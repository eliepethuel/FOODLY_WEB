from django.urls import path
from base.views.contact import contact_view

app_name = 'base'

urlpatterns = [
    path('contact/', contact_view, name='contact'),
]
