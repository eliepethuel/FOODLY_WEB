from django.urls import path, include
from rest_framework.routers import DefaultRouter
from delivery.api import LivraisonViewSet

app_name = 'delivery'

router = DefaultRouter()
router.register(r'livraisons', LivraisonViewSet, basename='livraison')

urlpatterns = [
    path('', include(router.urls)),
]