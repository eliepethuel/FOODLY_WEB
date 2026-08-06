from django.urls import path, include
from rest_framework.routers import DefaultRouter
from menu.api import PlatViewSet, CategorieMenuViewSet

app_name = 'menu'

router = DefaultRouter()
router.register(r'plats', PlatViewSet, basename='plat')
router.register(r'categories', CategorieMenuViewSet, basename='categorie')

urlpatterns = [
    path('', include(router.urls)),
]
