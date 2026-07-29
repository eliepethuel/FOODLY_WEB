from django.urls import path
from menu.views.menu_views import menu, api_plats, api_categories

app_name = 'menu'

urlpatterns = [
    path('', menu, name='menu'),
    path('api/plats/', api_plats, name='api_plats'),
    path('api/categories/', api_categories, name='api_categories'),
]

