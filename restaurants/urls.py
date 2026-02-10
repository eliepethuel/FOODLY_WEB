from django.urls import path
from restaurants.views.index import index

app_name = 'restaurants'

urlpatterns = [
    path('', index, name='index'),
]
