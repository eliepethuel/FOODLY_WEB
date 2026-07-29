from django.db import models
from base.models.standard_models import StandardModel

class ContactMessage(StandardModel):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    number = models.CharField(max_length=20, blank=True, null=True)
    message = models.TextField()

    def __str__(self):
        return f"Message de {self.name} ({self.email})"
