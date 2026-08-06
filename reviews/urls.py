from django.urls import path, include
from rest_framework.routers import DefaultRouter
from reviews.api import AvisViewSet

app_name = 'reviews'

router = DefaultRouter()
router.register(r'avis', AvisViewSet, basename='avis')

urlpatterns = [
    path('', include(router.urls)),
]