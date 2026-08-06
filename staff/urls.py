from django.urls import path
from staff.api import api_kpis, api_changer_statut_commande, api_tables, api_table_etat

app_name = 'staff'

urlpatterns = [
    path('kpis/', api_kpis, name='api_kpis'),
    path('commande/<int:commande_id>/statut/', api_changer_statut_commande, name='api_statut_commande'),
    path('tables/', api_tables, name='api_tables'),
    path('table/<int:table_id>/etat/', api_table_etat, name='api_table_etat'),
]
