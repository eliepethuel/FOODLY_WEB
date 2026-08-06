import uuid
from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


def generer_numero_commande():
    """
    Génère un numéro de commande unique lisible : CMD-XXXX
    ex: CMD-0042, CMD-0153
    Le numéro est séquentiel basé sur le count total des commandes.
    """
    count = Commande.objects.count() + 1
    return f"CMD-{count:04d}"


class Commande(StandardModel):
    """
    Commande passée dans le restaurant.
    
    Une commande passe par ces statuts dans l'ordre :
    
    nouvelle → acceptée → en_preparation → prête → servie → payée → terminée
    
    Pour les commandes annulées : n'importe quel statut → annulée
    
    Acteurs :
    - utilisateur : le client (nullable pour les commandes passées par le serveur)
    - serveur : l'employé qui a pris la commande en salle
    - table : la table physique (null si livraison ou à emporter)
    """
    STATUT_CHOICES = (
        ('nouvelle', 'Nouvelle'),            # Vient d'être créée, pas encore vue par la cuisine
        ('acceptee', 'Acceptée'),            # La cuisine a vu et accepté la commande
        ('en_preparation', 'En préparation'), # Cuisinier est en train de préparer
        ('prete', 'Prête'),                  # Tous les plats sont prêts, attente du serveur
        ('servie', 'Servie'),                # Le serveur a apporté les plats à la table
        ('payee', 'Payée'),                  # Le caissier a encaissé
        ('terminee', 'Terminée'),            # Archivée, table nettoyée
        ('annulee', 'Annulée'),              # Annulée à n'importe quelle étape
    )

    TYPE_CHOICES = (
        ('sur_place', 'Sur place'),      # Client mange à la table du restaurant
        ('livraison', 'Livraison'),      # Livraison à domicile
        ('emporter', 'À emporter'),     # Client vient récupérer sa commande
    )

    # ─── Identifiant lisible ─────────────────────────────────────────────────
    numero = models.CharField(
        max_length=20, unique=True, blank=True,
        help_text="Généré automatiquement : CMD-0042"
    )

    # ─── Qui a commandé ──────────────────────────────────────────────────────
    utilisateur = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='commandes_client',
        help_text="Client connecté (null si commande créée par le serveur)"
    )
    serveur = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='commandes_serveur',
        help_text="Employé qui a pris la commande"
    )

    # ─── Où ──────────────────────────────────────────────────────────────────
    table = models.ForeignKey(
        'restaurants.Table',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='commandes',
        help_text="Null si livraison ou à emporter"
    )
    type_commande = models.CharField(
        max_length=20, choices=TYPE_CHOICES, default='sur_place'
    )

    # ─── État ────────────────────────────────────────────────────────────────
    statut = models.CharField(
        max_length=20, choices=STATUT_CHOICES, default='nouvelle'
    )

    # ─── Montants ────────────────────────────────────────────────────────────
    prix_total = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        help_text="Calculé automatiquement à partir des lignes de commande"
    )

    # ─── Notes ───────────────────────────────────────────────────────────────
    notes = models.TextField(
        blank=True,
        help_text="Instructions générales pour la commande"
    )

    class Meta:
        verbose_name = 'Commande'
        verbose_name_plural = 'Commandes'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        """Génère le numéro de commande automatiquement à la création."""
        if not self.numero:
            self.numero = generer_numero_commande()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.numero} — {self.get_statut_display()}"

    def calculer_total(self):
        """Recalcule et sauvegarde le prix total depuis les lignes."""
        # On calcule la somme (ligne.prix_unitaire * ligne.quantite)
        total = sum(
            ligne.prix_unitaire * ligne.quantite
            for ligne in self.lignes.all()
            if ligne.prix_unitaire is not None
        )
        self.prix_total = total
        self.save(update_fields=['prix_total'])
        return total

    @property
    def nombre_articles(self):
        return sum(ligne.quantite for ligne in self.lignes.all())


class ArticleCommande(StandardModel):
    """
    Ligne d'une commande : un plat avec une quantité et un statut propre.
    
    Chaque plat d'une commande a son propre état de préparation.
    Exemple : dans la commande CMD-0042 (Table 5) :
    - 2 Burgers → statut: 'pret' (déjà prêts)
    - 1 Pizza   → statut: 'preparation' (encore au four)
    
    Le champ 'notes' permet les instructions cuisine par article :
    "sans oignon", "bien cuit", "végétarien", etc.
    """
    STATUT_CHOICES = (
        ('attente', 'En attente'),         # Pas encore commencé
        ('preparation', 'En préparation'), # Cuisinier a commencé
        ('pret', 'Prêt'),                  # Prêt à être servi
        ('servi', 'Servi'),                # Apporté à la table
    )

    commande = models.ForeignKey(
        Commande,
        on_delete=models.CASCADE,
        related_name='lignes'
    )
    plat = models.ForeignKey(
        'menu.Plat',
        on_delete=models.PROTECT,          # PROTECT : ne pas supprimer un plat commandé
        related_name='lignes_commande'
    )
    quantite = models.PositiveIntegerField(default=1)
    prix_unitaire = models.DecimalField(
        max_digits=10, decimal_places=2,
        help_text="Prix au moment de la commande (historique même si le plat change de prix)"
    )
    statut = models.CharField(
        max_length=20, choices=STATUT_CHOICES, default='attente'
    )
    notes = models.TextField(
        blank=True,
        help_text="Instructions cuisine : 'sans oignon', 'bien cuit'..."
    )

    class Meta:
        verbose_name = 'Article de commande'
        verbose_name_plural = 'Articles de commande'

    def __str__(self):
        return f"{self.quantite}x {self.plat.nom} ({self.commande.numero})"

    @property
    def prix_total_ligne(self):
        return self.prix_unitaire * self.quantite

    def save(self, *args, **kwargs):
        # Auto-fetch price from plat if not set
        if not self.prix_unitaire and self.plat:
            self.prix_unitaire = self.plat.prix
        super().save(*args, **kwargs)
        # Auto-recalculate the order's total
        if self.commande:
            self.commande.calculer_total()

    def delete(self, *args, **kwargs):
        commande = self.commande
        super().delete(*args, **kwargs)
        # Recalculate after deletion
        if commande:
            commande.calculer_total()
