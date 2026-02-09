from django.db import models
from base.models.standard_models import StandardModel
from orders.models import Commande

class Paiement(StandardModel):
    MODE_PAIEMENT_CHOICES = (
        ('carte', 'Carte bancaire'),
        ('mobile_money', 'Mobile Money'),
    )

    commande = models.OneToOneField(Commande, on_delete=models.CASCADE)
    mode_paiement = models.CharField(max_length=20, choices=MODE_PAIEMENT_CHOICES)
    paiement_reussi = models.BooleanField(default=False)
    reference_transaction = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Paiement commande #{self.commande.id}"
