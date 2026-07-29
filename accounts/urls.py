from django.urls import path
from accounts.views.login import login_view, logout_view
from accounts.views.profile import profile_view

app_name = 'accounts'

urlpatterns = [
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('profile/', profile_view, name='profile'),
]
