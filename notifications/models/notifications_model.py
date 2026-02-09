from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from orders.models import Commande

class Notification(StandardModel):
    utilisateur = models.ForeignKey(User, on_delete=models.CASCADE)
    commande = models.ForeignKey(Commande, on_delete=models.CASCADE, blank=True, null=True)
    titre = models.CharField(max_length=255)
    message = models.TextField()
    lue = models.BooleanField(default=False)


    TYPE_CHOICES = (
        ('info', 'Info'),
        ('success', 'Succès'),
        ('warning', 'Alerte'),
        ('error', 'Erreur'),
    )
    type_notification = models.CharField(max_length=20, choices=TYPE_CHOICES, default='info')

    def __str__(self):
        return f"{self.titre} pour {self.utilisateur.username}"
