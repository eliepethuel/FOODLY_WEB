
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Admin Django (avec Jazzmin)
    path('foodly/', admin.site.urls),

    # Endpoints API REST
    path('api/accounts/', include('accounts.urls')),
    path('api/restaurants/', include('restaurants.urls')),
    path('api/menu/', include('menu.urls')),
    path('api/cart/', include('cart.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/payments/', include('payements.urls')),  # the app is named payements
    path('api/reservations/', include('reservations.urls')),
    path('api/delivery/', include('delivery.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/reviews/', include('reviews.urls')),
    path('api/staff/', include('staff.urls')),
    path('api/stock/', include('stock.urls')),
]

# Serving des fichiers media en développement (DEBUG=True uniquement)
# En production, ce sera géré par Nginx/Apache
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
