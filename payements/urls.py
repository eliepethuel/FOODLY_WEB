from django.urls import path, include
from rest_framework.routers import DefaultRouter
from payements.api import PaiementViewSet, FactureViewSet

app_name = 'payements'

router = DefaultRouter()
router.register(r'paiements', PaiementViewSet, basename='paiement')
router.register(r'factures', FactureViewSet, basename='facture')

urlpatterns = [
    path('', include(router.urls)),
]