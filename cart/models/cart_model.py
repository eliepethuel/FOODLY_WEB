from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from menu.models import Plat

class Panier(StandardModel):
    utilisateur = models.OneToOneField(User, on_delete=models.CASCADE)

    def __str__(self):
        return f"Panier de {self.utilisateur.username}"


class ArticlePanier(StandardModel):
    panier = models.ForeignKey(Panier, on_delete=models.CASCADE, related_name='articles')
    plat = models.ForeignKey(Plat, on_delete=models.CASCADE)
    quantite = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.plat.nom} x {self.quantite}"
