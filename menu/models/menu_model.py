from django.db import models
from base.models.standard_models import StandardModel
from restaurants.models import Restaurant

class CategorieMenu(StandardModel):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE)
    nom = models.CharField(max_length=100)

    def __str__(self):
        return self.nom


class Plat(StandardModel):
    categorie = models.ForeignKey(
        CategorieMenu,
        on_delete=models.CASCADE,
        related_name='plats'
    )
    nom = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    prix = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to='plats/', blank=True, null=True)
    disponible = models.BooleanField(default=True)

    def __str__(self):
        return self.nom
