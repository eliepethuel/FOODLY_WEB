from django.urls import path
from cart.views.panier import panier_view

app_name = 'cart'

urlpatterns = [
    path('panier/', panier_view, name='panier'),
]
