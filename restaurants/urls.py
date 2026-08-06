from django.urls import path, include
from rest_framework.routers import DefaultRouter
from restaurants.api import RestaurantViewSet, TableViewSet

app_name = 'restaurants'

router = DefaultRouter()
router.register(r'info', RestaurantViewSet, basename='restaurant')
router.register(r'tables', TableViewSet, basename='table')

urlpatterns = [
    path('', include(router.urls)),
]
