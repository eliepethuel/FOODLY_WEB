from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel

class Restaurant(StandardModel):
    proprietaire = models.ForeignKey(User, on_delete=models.CASCADE)
    nom = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    adresse = models.TextField()
    telephone = models.CharField(max_length=20)
    ouvert = models.BooleanField(default=True)

    def __str__(self):
        return self.nom
