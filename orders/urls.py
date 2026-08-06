from django.urls import path, include
from rest_framework.routers import DefaultRouter
from orders.api import CommandeViewSet, ArticleCommandeViewSet

app_name = 'orders'

router = DefaultRouter()
router.register(r'commandes', CommandeViewSet, basename='commande')
router.register(r'articles', ArticleCommandeViewSet, basename='articlecommande')

urlpatterns = [
    path('', include(router.urls)),
]

