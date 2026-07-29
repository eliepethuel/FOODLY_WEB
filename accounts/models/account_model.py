from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


class ProfilUtilisateur(StandardModel):
    """
    Profil étendu de l'utilisateur Django.
    Chaque utilisateur (client, serveur, cuisinier, caissier, admin, livreur)
    a un seul profil lié par OneToOne.
    """
    ROLE_CHOICES = (
        # ─── Rôles ERP (accès back-office /staff/) ───
        ('admin', 'Administrateur'),      # Accès total
        ('serveur', 'Serveur'),           # Crée/gère les commandes en salle
        ('cuisinier', 'Cuisinier'),       # Voit/prépare les commandes en cuisine
        ('caissier', 'Caissier'),         # Encaisse et génère les factures
        ('livreur', 'Livreur'),           # Gère les livraisons
        # ─── Rôles client (accès site public uniquement) ───
        ('client', 'Client'),             # Commande en ligne
    )

    utilisateur = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profil'
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='client')
    telephone = models.CharField(max_length=20, blank=True)
    adresse = models.TextField(blank=True)
    photo = models.ImageField(
        upload_to='staff/photos/',
        blank=True,
        null=True,
        help_text="Photo de profil (employé ou client)"
    )

    class Meta:
        verbose_name = 'Profil utilisateur'
        verbose_name_plural = 'Profils utilisateurs'

    def __str__(self):
        return f"{self.utilisateur.get_full_name() or self.utilisateur.username} ({self.get_role_display()})"

    # ─── Propriétés utilitaires ──────────────────────────────────────────────

    @property
    def est_staff(self):
        """Retourne True si l'utilisateur a accès au back-office ERP."""
        return self.role in ('admin', 'serveur', 'cuisinier', 'caissier', 'livreur')

    @property
    def est_admin(self):
        return self.role == 'admin'

    @property
    def est_cuisinier(self):
        return self.role == 'cuisinier'

    @property
    def est_caissier(self):
        return self.role == 'caissier'

    @property
    def est_serveur(self):
        return self.role == 'serveur'

    @property
    def est_livreur(self):
        return self.role == 'livreur'
