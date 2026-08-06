from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from delivery.models.delivery_model import Livraison
from delivery.serializers import LivraisonSerializer

class LivraisonViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Livraisons to be viewed or edited.
    """
    queryset = Livraison.objects.all().order_by('-created_at')
    serializer_class = LivraisonSerializer
    permission_classes = [IsAuthenticated]
