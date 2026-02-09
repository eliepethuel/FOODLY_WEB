from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from restaurants.models import Restaurant

class Avis(StandardModel):
    utilisateur = models.ForeignKey(User, on_delete=models.CASCADE)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE)
    note = models.PositiveIntegerField()
    commentaire = models.TextField(blank=True)

    def __str__(self):
        return f"Avis {self.note}/5"
