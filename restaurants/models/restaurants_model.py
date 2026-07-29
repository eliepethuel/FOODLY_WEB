from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


class Restaurant(StandardModel):
    """
    Modèle principal du restaurant.
    V1 : Un seul restaurant, mais l'architecture FK permet d'étendre
    facilement à plusieurs établissements en V2.
    """
    proprietaire = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='restaurants'
    )
    nom = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    adresse = models.TextField()
    telephone = models.CharField(max_length=20)
    logo = models.ImageField(upload_to='restaurant/logos/', blank=True, null=True)
    ouvert = models.BooleanField(default=True)

    # Configuration tarifaire
    tva = models.DecimalField(
        max_digits=5, decimal_places=2, default=18.00,
        help_text="Taux de TVA en pourcentage (ex: 18.00 pour 18%)"
    )
    devise = models.CharField(max_length=10, default='FCFA')
    frais_livraison = models.DecimalField(
        max_digits=8, decimal_places=2, default=0.00,
        help_text="Frais de livraison par défaut"
    )

    # Horaires (texte libre pour la V1)
    horaires = models.TextField(
        blank=True,
        help_text="Ex: Lun-Ven 8h-22h, Sam-Dim 10h-23h"
    )

    class Meta:
        verbose_name = 'Restaurant'
        verbose_name_plural = 'Restaurants'

    def __str__(self):
        return self.nom


class Table(StandardModel):
    """
    Table physique du restaurant.
    Chaque table a un état qui change au fil du service :
    libre → occupée → nettoyage → libre
    
    Les champs position_x/position_y (valeurs entre 0 et 1)
    permettent de positionner visuellement la table sur le plan de salle
    interactif du back-office staff.
    """
    ETAT_CHOICES = (
        ('libre', 'Libre'),            # Disponible, personne n'est assis
        ('occupee', 'Occupée'),        # Client(s) en train de manger
        ('reservee', 'Réservée'),      # Réservation confirmée pour plus tard
        ('nettoyage', 'Nettoyage'),    # Client parti, table en cours de nettoyage
    )

    restaurant = models.ForeignKey(
        Restaurant,
        on_delete=models.CASCADE,
        related_name='tables'
    )
    numero = models.PositiveIntegerField(help_text="Numéro de table affiché en salle")
    capacite = models.PositiveIntegerField(help_text="Nombre maximum de convives")
    etat = models.CharField(
        max_length=20, choices=ETAT_CHOICES, default='libre'
    )

    # Position sur le plan de salle (0.0 à 1.0 = 0% à 100% de la zone)
    position_x = models.FloatField(default=0.1, help_text="Position horizontale (0.0 à 1.0)")
    position_y = models.FloatField(default=0.1, help_text="Position verticale (0.0 à 1.0)")

    class Meta:
        verbose_name = 'Table'
        verbose_name_plural = 'Tables'
        unique_together = ('restaurant', 'numero')  # Pas deux tables avec le même numéro
        ordering = ['numero']

    def __str__(self):
        return f"Table {self.numero} ({self.capacite} pers.) — {self.get_etat_display()}"

    @property
    def est_libre(self):
        return self.etat == 'libre'

    @property
    def est_occupee(self):
        return self.etat == 'occupee'
