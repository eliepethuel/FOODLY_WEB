
from django.contrib import admin
from django.urls import path,include

urlpatterns = [
    path('foodly/', admin.site.urls),
    path('base/', include('base.urls')),
    path('accounts/', include('accounts.urls')),
    path('cart/', include('cart.urls')),
    path('delivery/', include('delivery.urls')),
    path('menu/', include('menu.urls')),
    path('notifications/', include('notifications.urls')),
    path('payements/', include('payements.urls')),
    path('orders/', include('orders.urls')),
    path('reviews/', include('reviews.urls')),
    path('', include('restaurants.urls')),
    
]
