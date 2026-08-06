from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from stock.models import Ingredient, Recette, MouvementStock
from stock.serializers import IngredientSerializer, RecetteSerializer, MouvementStockSerializer

class IngredientViewSet(viewsets.ModelViewSet):
    queryset = Ingredient.objects.all().order_by('nom')
    serializer_class = IngredientSerializer
    permission_classes = [IsAuthenticated]

class RecetteViewSet(viewsets.ModelViewSet):
    queryset = Recette.objects.all().order_by('-created_at')
    serializer_class = RecetteSerializer
    permission_classes = [IsAuthenticated]

class MouvementStockViewSet(viewsets.ModelViewSet):
    queryset = MouvementStock.objects.all().order_by('-created_at')
    serializer_class = MouvementStockSerializer
    permission_classes = [IsAuthenticated]
