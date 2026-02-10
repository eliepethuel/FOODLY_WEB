from django.urls import path
from menu.views.menu_views import menu

app_name = 'menu'

urlpatterns = [
    path('', menu, name='menu'),
]
