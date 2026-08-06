from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from reviews.models.reviews_model import Avis
from reviews.serializers import AvisSerializer

class AvisViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Avis to be viewed or edited.
    """
    queryset = Avis.objects.all().order_by('-created_at')
    serializer_class = AvisSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
