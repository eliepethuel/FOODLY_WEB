from django.db import models
from base.models.standard_models import StandardModel
from restaurants.models import Restaurant


class CategorieMenu(StandardModel):
    """
    Catégorie de plats (Entrées, Boissons, Desserts, Pizza, Burger...).
    
    Le champ 'icone' accepte une classe FontAwesome (ex: 'fa-pizza-slice')
    pour un affichage visuel dans le menu et dans le back-office.
    Le champ 'ordre' permet à l'admin de trier manuellement les catégories.
    """
    restaurant = models.ForeignKey(
        Restaurant,
        on_delete=models.CASCADE,
        related_name='categories'
    )
    nom = models.CharField(max_length=100)
    icone = models.CharField(
        max_length=50, blank=True, default='fa-utensils',
        help_text="Classe FontAwesome (ex: fa-pizza-slice, fa-burger)"
    )
    ordre = models.PositiveIntegerField(
        default=0,
        help_text="Ordre d'affichage (0 = en premier)"
    )

    class Meta:
        verbose_name = 'Catégorie de menu'
        verbose_name_plural = 'Catégories de menu'
        ordering = ['ordre', 'nom']

    def __str__(self):
        return self.nom


class Plat(StandardModel):
    """
    Plat proposé au menu du restaurant.
    
    Champs clés :
    - temps_preparation : affiché en cuisine pour estimer les délais
    - disponible : peut être désactivé rapidement si rupture de stock manuelle
    - ordre : tri manuel dans la catégorie
    - calories : optionnel, pour affichage nutritionnel futur
    """
    categorie = models.ForeignKey(
        CategorieMenu,
        on_delete=models.CASCADE,
        related_name='plats'
    )
    nom = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    prix = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(
        upload_to='plats/',
        blank=True,
        null=True,
        help_text="Photo du plat (sera affichée sur le menu et en cuisine)"
    )
    disponible = models.BooleanField(
        default=True,
        help_text="Décocher pour masquer ce plat du menu sans le supprimer"
    )
    temps_preparation = models.PositiveIntegerField(
        default=15,
        help_text="Temps de préparation estimé en minutes (affiché en cuisine)"
    )
    calories = models.PositiveIntegerField(
        blank=True, null=True,
        help_text="Valeur calorique (optionnel, affichage nutritionnel futur)"
    )
    ordre = models.PositiveIntegerField(
        default=0,
        help_text="Ordre d'affichage dans la catégorie"
    )

    class Meta:
        verbose_name = 'Plat'
        verbose_name_plural = 'Plats'
        ordering = ['ordre', 'nom']

    def __str__(self):
        return f"{self.nom} — {self.prix} FCFA"

    @property
    def prix_formate(self):
        """Retourne le prix formaté avec la devise."""
        return f"{self.prix:,.0f} FCFA"
