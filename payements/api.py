from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from payements.models.payement_model import Paiement, Facture
from payements.serializers import PaiementSerializer, FactureSerializer

class PaiementViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Paiements to be viewed or edited.
    """
    queryset = Paiement.objects.all().order_by('-created_at')
    serializer_class = PaiementSerializer
    permission_classes = [IsAuthenticated]

class FactureViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows Factures to be viewed.
    """
    queryset = Facture.objects.all().order_by('-created_at')
    serializer_class = FactureSerializer
    permission_classes = [IsAuthenticated]
