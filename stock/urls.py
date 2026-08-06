from django.urls import path, include
from rest_framework.routers import DefaultRouter
from stock.api import IngredientViewSet, RecetteViewSet, MouvementStockViewSet

app_name = 'stock'

router = DefaultRouter()
router.register(r'ingredients', IngredientViewSet, basename='ingredient')
router.register(r'recettes', RecetteViewSet, basename='recette')
router.register(r'mouvements', MouvementStockViewSet, basename='mouvementstock')

urlpatterns = [
    path('', include(router.urls)),
]
