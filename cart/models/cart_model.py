from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel
from menu.models import Plat


class Panier(StandardModel):
    """
    Panier d'achat — Logique hybride session/utilisateur.

    Visiteur non connecté  →  session_key renseigné, utilisateur = null
    Client connecté        →  utilisateur renseigné, session_key = null
    À la connexion         →  fusion automatique des deux (signal)
    """
    utilisateur = models.OneToOneField(
        User, on_delete=models.CASCADE,
        null=True, blank=True,
        related_name='panier'
    )
    session_key = models.CharField(
        max_length=40, null=True, blank=True, unique=True,
        help_text="Clé de session Django pour les visiteurs non connectés"
    )

    class Meta:
        verbose_name = 'Panier'
        verbose_name_plural = 'Paniers'

    def __str__(self):
        if self.utilisateur:
            return f"Panier de {self.utilisateur.username}"
        return f"Panier visiteur ({self.session_key[:8]}...)"

    @property
    def total(self):
        return sum(a.prix_total for a in self.articles.select_related('plat').all())

    @property
    def nombre_articles(self):
        return sum(a.quantite for a in self.articles.all())


class ArticlePanier(StandardModel):
    """Article dans le panier."""
    panier = models.ForeignKey(Panier, on_delete=models.CASCADE, related_name='articles')
    plat = models.ForeignKey(Plat, on_delete=models.CASCADE)
    quantite = models.PositiveIntegerField(default=1)

    class Meta:
        verbose_name = 'Article de panier'
        verbose_name_plural = 'Articles de panier'
        unique_together = ('panier', 'plat')

    def __str__(self):
        return f"{self.plat.nom} x{self.quantite}"

    @property
    def prix_unitaire(self):
        return self.plat.prix

    @property
    def prix_total(self):
        return self.plat.prix * self.quantite
