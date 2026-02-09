from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel

class ProfilUtilisateur(StandardModel):
    ROLE_CHOICES = (
        ('client', 'Client'),
        ('restaurant', 'Restaurant'),
        ('livreur', 'Livreur'),
        ('admin', 'Administrateur'),
    )

    utilisateur = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    telephone = models.CharField(max_length=20, blank=True)
    adresse = models.TextField(blank=True)

    def __str__(self):
        return f"{self.utilisateur.username} - {self.role}"
