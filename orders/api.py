from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from orders.models.orders_model import Commande, ArticleCommande
from orders.serializers import CommandeSerializer, ArticleCommandeSerializer

class CommandeViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Commandes to be viewed or edited.
    """
    queryset = Commande.objects.all().order_by('-created_at')
    serializer_class = CommandeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        # Filtrer par utilisateur si non-staff
        if not self.request.user.is_staff:
            queryset = queryset.filter(utilisateur=self.request.user)
        return queryset

class ArticleCommandeViewSet(viewsets.ModelViewSet):
    """
    API endpoint for ArticleCommande.
    """
    queryset = ArticleCommande.objects.all()
    serializer_class = ArticleCommandeSerializer
    permission_classes = [IsAuthenticated]
