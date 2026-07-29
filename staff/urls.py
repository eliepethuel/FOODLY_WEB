from django.urls import path
from staff import views

app_name = 'staff'

urlpatterns = [
    # Auth
    path('login/', views.staff_login, name='login'),
    path('logout/', views.staff_logout, name='logout'),

    # Dashboard
    path('', views.dashboard, name='dashboard'),
    path('dashboard/', views.dashboard, name='dashboard'),

    # API KPIs (AJAX)
    path('api/kpis/', views.api_kpis, name='api_kpis'),

    # Commandes
    path('commandes/', views.commandes_list, name='commandes'),
    path('api/commande/<int:commande_id>/statut/', views.api_changer_statut_commande, name='api_statut_commande'),

    # Cuisine (Kanban)
    path('cuisine/', views.cuisine, name='cuisine'),

    # Plan de salle
    path('tables/', views.plan_salle, name='tables'),
    path('api/tables/', views.api_tables, name='api_tables'),
    path('api/table/<int:table_id>/etat/', views.api_table_etat, name='api_table_etat'),

    # Caisse
    path('caisse/', views.caisse, name='caisse'),

    # Menu
    path('menu/', views.gestion_menu, name='menu'),

    # Stock
    path('stock/', views.gestion_stock, name='stock'),

    # Réservations
    path('reservations/', views.reservations, name='reservations'),

    # Rapports
    path('rapports/', views.rapports, name='rapports'),
]
