from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


class Ingredient(StandardModel):
    """
    Ingrédient utilisé en cuisine (poulet, tomate, huile, sel...).
    
    La gestion du stock repose sur deux valeurs :
    - quantite_stock : quantité actuellement disponible
    - stock_minimum  : seuil d'alerte en dessous duquel une rupture est signalée
    
    Quand quantite_stock <= stock_minimum → alerte dans le dashboard admin.
    Le cuisinier peut signaler une rupture manuellement depuis l'interface cuisine.
    """
    UNITE_CHOICES = (
        ('g', 'Gramme (g)'),
        ('kg', 'Kilogramme (kg)'),
        ('L', 'Litre (L)'),
        ('cl', 'Centilitre (cl)'),
        ('ml', 'Millilitre (ml)'),
        ('unite', 'Unité (pièce)'),
        ('sachet', 'Sachet'),
        ('boite', 'Boîte'),
    )

    nom = models.CharField(max_length=100, unique=True)
    unite = models.CharField(max_length=10, choices=UNITE_CHOICES)
    quantite_stock = models.DecimalField(
        max_digits=10, decimal_places=3, default=0,
        help_text="Quantité actuellement en stock"
    )
    stock_minimum = models.DecimalField(
        max_digits=10, decimal_places=3, default=0,
        help_text="Seuil d'alerte : en dessous = rupture signalée"
    )
    prix_achat = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        help_text="Prix d'achat unitaire (pour calcul du coût matière)"
    )

    class Meta:
        verbose_name = 'Ingrédient'
        verbose_name_plural = 'Ingrédients'
        ordering = ['nom']

    def __str__(self):
        return f"{self.nom} ({self.quantite_stock} {self.unite})"

    @property
    def en_rupture(self):
        """True si le stock est au niveau d'alerte ou en dessous."""
        return self.quantite_stock <= self.stock_minimum

    @property
    def pourcentage_stock(self):
        """Pourcentage de stock restant par rapport au minimum (pour les jauges UI)."""
        if self.stock_minimum == 0:
            return 100
        ratio = float(self.quantite_stock) / float(self.stock_minimum) * 100
        return min(ratio, 100)


class Recette(StandardModel):
    """
    Association entre un Plat et ses Ingrédients avec les quantités nécessaires.
    
    Exemple :
    - Poulet braisé → 1 poulet (unité) + 200g d'oignon + 5g de sel
    
    Cette table est utilisée pour :
    1. Déduire automatiquement le stock quand une commande est validée
    2. Calculer le coût matière d'un plat
    3. Vérifier si un plat est réalisable avec le stock disponible
    """
    plat = models.ForeignKey(
        'menu.Plat',
        on_delete=models.CASCADE,
        related_name='recette'
    )
    ingredient = models.ForeignKey(
        Ingredient,
        on_delete=models.CASCADE,
        related_name='utilisations'
    )
    quantite = models.DecimalField(
        max_digits=10, decimal_places=3,
        help_text="Quantité utilisée dans l'unité de l'ingrédient"
    )

    class Meta:
        verbose_name = 'Ligne de recette'
        verbose_name_plural = 'Recettes'
        unique_together = ('plat', 'ingredient')  # Un ingrédient une seule fois par recette

    def __str__(self):
        return f"{self.plat.nom} → {self.quantite} {self.ingredient.unite} de {self.ingredient.nom}"


class MouvementStock(StandardModel):
    """
    Journal de tous les mouvements de stock.
    
    Chaque changement de stock (entrée ou sortie) est enregistré ici.
    Cela permet :
    - De tracer l'historique complet du stock
    - De calculer la valeur des pertes
    - D'auditer les ajustements d'inventaire
    - De reconstruire le stock à n'importe quelle date (inventaire retrospectif)
    
    Types de mouvements :
    - 'entree'      : Achat fournisseur — augmente le stock
    - 'sortie'      : Vente d'un plat — diminue le stock automatiquement
    - 'perte'       : Casse, périmé, erreur de cuisine — diminue le stock
    - 'ajustement'  : Correction après inventaire physique
    """
    TYPE_CHOICES = (
        ('entree', 'Entrée fournisseur'),
        ('sortie', 'Sortie vente'),
        ('perte', 'Perte / Casse'),
        ('ajustement', 'Ajustement inventaire'),
    )

    ingredient = models.ForeignKey(
        Ingredient,
        on_delete=models.CASCADE,
        related_name='mouvements'
    )
    type_mouvement = models.CharField(max_length=20, choices=TYPE_CHOICES)
    quantite = models.DecimalField(
        max_digits=10, decimal_places=3,
        help_text="Quantité du mouvement (toujours positive, le type indique le sens)"
    )
    quantite_avant = models.DecimalField(
        max_digits=10, decimal_places=3,
        help_text="Stock avant ce mouvement (pour audit)"
    )
    quantite_apres = models.DecimalField(
        max_digits=10, decimal_places=3,
        help_text="Stock après ce mouvement (pour audit)"
    )
    note = models.TextField(blank=True, help_text="Raison du mouvement")
    fait_par = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='mouvements_stock'
    )
    # Lien optionnel vers la commande qui a déclenché la sortie
    commande = models.ForeignKey(
        'orders.Commande',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='mouvements_stock'
    )

    class Meta:
        verbose_name = 'Mouvement de stock'
        verbose_name_plural = 'Mouvements de stock'
        ordering = ['-created_at']

    def __str__(self):
        sens = '+' if self.type_mouvement == 'entree' else '-'
        return f"{sens}{self.quantite} {self.ingredient.unite} de {self.ingredient.nom} ({self.get_type_mouvement_display()})"
