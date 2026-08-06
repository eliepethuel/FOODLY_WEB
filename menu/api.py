from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from menu.models import Plat, CategorieMenu
from menu.serializers import PlatSerializer, CategorieMenuSerializer

class PlatViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows Plats to be viewed.
    """
    queryset = Plat.objects.filter(disponible=True, active=True).select_related('categorie')
    serializer_class = PlatSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        categorie_id = self.request.query_params.get('categorie')
        if categorie_id:
            queryset = queryset.filter(categorie_id=categorie_id)
        return queryset

class CategorieMenuViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows Categories to be viewed.
    """
    queryset = CategorieMenu.objects.filter(active=True).order_by('ordre', 'nom')
    serializer_class = CategorieMenuSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
