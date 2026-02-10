from django.urls import path
from orders.views.commande import commande_view
from orders.views.historique import historique_view

app_name = 'orders'

urlpatterns = [
    path('commande/', commande_view, name='commande'),
    path('historique/', historique_view, name='historique'),
]
