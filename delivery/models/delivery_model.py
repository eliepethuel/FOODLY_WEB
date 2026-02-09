from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from orders.models import Commande

class Livraison(StandardModel):
    commande = models.OneToOneField(Commande, on_delete=models.CASCADE)
    livreur = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    statut = models.CharField(max_length=50, default='en_attente')

    def __str__(self):
        return f"Livraison commande #{self.commande.id}"
