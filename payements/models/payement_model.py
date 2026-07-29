from django.db import models
from django.contrib.auth.models import User
from base.models.standard_models import StandardModel


def generer_numero_facture():
    """
    Génère un numéro de facture unique : FAC-AAAA-XXXX
    ex: FAC-2025-0001
    """
    from datetime import date
    annee = date.today().year
    count = Facture.objects.filter(created_at__year=annee).count() + 1
    return f"FAC-{annee}-{count:04d}"


class Paiement(StandardModel):
    """
    Paiement d'une commande.
    
    Modes de paiement supportés :
    - especes      : Le client paie en cash. On saisit le montant reçu → monnaie calculée
    - carte        : Paiement par carte bancaire
    - wave         : Mobile Money Wave (Côte d'Ivoire)
    - orange_money : Mobile Money Orange Money
    - mixte        : Combinaison de plusieurs modes (ex: espèces + Wave)
    
    La TVA est stockée au moment du paiement pour conserver l'historique
    même si le taux change plus tard.
    """
    MODE_CHOICES = (
        ('especes', 'Espèces'),
        ('carte', 'Carte bancaire'),
        ('wave', 'Wave'),
        ('orange_money', 'Orange Money'),
        ('mixte', 'Paiement mixte'),
    )

    commande = models.OneToOneField(
        'orders.Commande',
        on_delete=models.CASCADE,
        related_name='paiement'
    )
    mode_paiement = models.CharField(max_length=20, choices=MODE_CHOICES)
    paiement_reussi = models.BooleanField(default=False)
    reference_transaction = models.CharField(
        max_length=255, blank=True,
        help_text="Référence Wave/Orange Money ou numéro de reçu carte"
    )

    # ─── Montants ────────────────────────────────────────────────────────────
    montant = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        help_text="Montant total à payer (TTC)"
    )
    montant_recu = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text="Montant remis par le client (espèces)"
    )
    monnaie_rendue = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text="Monnaie à rendre au client = montant_recu - montant"
    )

    # ─── TVA ─────────────────────────────────────────────────────────────────
    tva_taux = models.DecimalField(
        max_digits=5, decimal_places=2, default=18.00,
        help_text="Taux TVA appliqué (historique)"
    )
    tva_montant = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        help_text="Montant TVA = montant_ht × tva_taux / 100"
    )
    montant_ht = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        help_text="Montant hors taxes"
    )

    # ─── Qui a encaissé ──────────────────────────────────────────────────────
    caissier = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='paiements_encaisses',
        help_text="Employé qui a traité le paiement"
    )

    class Meta:
        verbose_name = 'Paiement'
        verbose_name_plural = 'Paiements'
        ordering = ['-created_at']

    def __str__(self):
        return f"Paiement {self.commande.numero} — {self.get_mode_paiement_display()} — {self.montant} FCFA"

    def calculer_tva(self, montant_ht, taux_tva):
        """Calcule et stocke les montants TVA."""
        self.montant_ht = montant_ht
        self.tva_taux = taux_tva
        self.tva_montant = round(montant_ht * taux_tva / 100, 2)
        self.montant = round(montant_ht + self.tva_montant, 2)

    def calculer_monnaie(self):
        """Calcule la monnaie à rendre (espèces)."""
        if self.montant_recu and self.montant:
            self.monnaie_rendue = max(0, self.montant_recu - self.montant)


class Facture(StandardModel):
    """
    Facture générée après chaque paiement réussi.
    
    La facture contient :
    - Un numéro unique (FAC-2025-0001)
    - Le PDF généré par ReportLab (en-tête, plats, totaux, TVA)
    - Un QR code (image PNG) qui peut être scanné pour vérifier l'authenticité
    
    Le PDF et le QR code sont stockés dans le dossier media/ Django.
    """
    paiement = models.OneToOneField(
        Paiement,
        on_delete=models.CASCADE,
        related_name='facture'
    )
    numero = models.CharField(
        max_length=30, unique=True, blank=True,
        help_text="Généré automatiquement : FAC-2025-0001"
    )
    pdf = models.FileField(
        upload_to='factures/pdf/',
        blank=True,
        help_text="PDF généré par ReportLab"
    )
    qr_code = models.ImageField(
        upload_to='factures/qr/',
        blank=True,
        help_text="QR code PNG pour vérification"
    )

    class Meta:
        verbose_name = 'Facture'
        verbose_name_plural = 'Factures'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.numero:
            self.numero = generer_numero_facture()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Facture {self.numero}"
