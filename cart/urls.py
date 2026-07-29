from django.urls import path
from cart.views.panier import (
    panier, api_panier_get, api_panier_ajouter,
    api_panier_modifier, api_panier_supprimer, api_panier_vider
)

app_name = 'cart'

urlpatterns = [
    path('panier/', panier, name='panier'),
    # API AJAX
    path('api/', api_panier_get, name='api_panier'),
    path('api/add/', api_panier_ajouter, name='api_ajouter'),
    path('api/update/', api_panier_modifier, name='api_modifier'),
    path('api/remove/', api_panier_supprimer, name='api_supprimer'),
    path('api/clear/', api_panier_vider, name='api_vider'),
]
