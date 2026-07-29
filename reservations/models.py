from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


class Reservation(StandardModel):
    """
    Réservation d'une table par un client.
    
    Une réservation peut être créée :
    - Par un client depuis le site public (formulaire en ligne)
    - Par un employé par téléphone (depuis le back-office)
    
    Cycle de vie :
    confirmee → (le jour J) → terminee
    confirmee → (client absent ou annulation) → annulee
    
    Quand une réservation devient active (le client arrive),
    le serveur la convertit en commande depuis le plan de salle.
    """
    STATUT_CHOICES = (
        ('en_attente', 'En attente de confirmation'),
        ('confirmee', 'Confirmée'),
        ('annulee', 'Annulée'),
        ('terminee', 'Terminée'),          # Client est venu, repas terminé
        ('no_show', 'No-show'),            # Client ne s'est pas présenté
    )

    # ─── Informations client ──────────────────────────────────────────────────
    nom_client = models.CharField(max_length=200)
    telephone = models.CharField(max_length=20)
    email = models.EmailField(blank=True, help_text="Pour l'envoi de confirmation")
    nombre_personnes = models.PositiveIntegerField(
        help_text="Nombre de convives attendus"
    )

    # ─── Quand ───────────────────────────────────────────────────────────────
    date = models.DateField()
    heure = models.TimeField()

    # ─── Où ──────────────────────────────────────────────────────────────────
    restaurant = models.ForeignKey(
        'restaurants.Restaurant',
        on_delete=models.CASCADE,
        related_name='reservations'
    )
    table = models.ForeignKey(
        'restaurants.Table',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reservations',
        help_text="Table assignée (peut être attribuée à l'arrivée)"
    )

    # ─── État ────────────────────────────────────────────────────────────────
    statut = models.CharField(
        max_length=20, choices=STATUT_CHOICES, default='confirmee'
    )
    notes = models.TextField(
        blank=True,
        help_text="Occasions spéciales, allergies, préférences..."
    )

    # ─── Traçabilité ─────────────────────────────────────────────────────────
    cree_par = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reservations_creees',
        help_text="Null si créée en ligne par le client"
    )
    # Si le client est connecté, on lie son compte
    client = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='mes_reservations',
        help_text="Compte client Django (si connecté)"
    )

    class Meta:
        verbose_name = 'Réservation'
        verbose_name_plural = 'Réservations'
        ordering = ['date', 'heure']

    def __str__(self):
        return f"Résa {self.nom_client} — {self.date} à {self.heure} ({self.nombre_personnes} pers.)"
