from django.urls import path, include
from rest_framework.routers import DefaultRouter
from cart.api import PanierViewSet, ArticlePanierViewSet

app_name = 'cart'

router = DefaultRouter()
router.register(r'paniers', PanierViewSet, basename='panier')
router.register(r'articles', ArticlePanierViewSet, basename='articlepanier')

urlpatterns = [
    path('', include(router.urls)),
]
