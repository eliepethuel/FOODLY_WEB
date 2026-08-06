from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from cart.models.cart_model import Panier, ArticlePanier
from cart.serializers import PanierSerializer, ArticlePanierSerializer

class PanierViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Paniers to be viewed or edited.
    """
    queryset = Panier.objects.all().order_by('-created_at')
    serializer_class = PanierSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            queryset = queryset.filter(utilisateur=self.request.user)
        return queryset

class ArticlePanierViewSet(viewsets.ModelViewSet):
    """
    API endpoint for ArticlePanier.
    """
    queryset = ArticlePanier.objects.all()
    serializer_class = ArticlePanierSerializer
    permission_classes = [IsAuthenticated]
