from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from menu.models import Plat

class Commande(StandardModel):
    STATUT_CHOICES = (
        ('en_attente', 'En attente'),
        ('payee', 'Payée'),
        ('en_preparation', 'En préparation'),
        ('livree', 'Livrée'),
        ('annulee', 'Annulée'),
    )

    utilisateur = models.ForeignKey(User, on_delete=models.CASCADE)
    statut = models.CharField(max_length=30, choices=STATUT_CHOICES, default='en_attente')
    prix_total = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return f"Commande #{self.id}"


class ArticleCommande(StandardModel):
    commande = models.ForeignKey(Commande, on_delete=models.CASCADE, related_name='articles')
    plat = models.ForeignKey(Plat, on_delete=models.CASCADE)
    quantite = models.PositiveIntegerField()
    prix = models.DecimalField(max_digits=10, decimal_places=2)
