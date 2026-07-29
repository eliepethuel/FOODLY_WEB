
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Admin Django (avec Jazzmin)
    path('foodly/', admin.site.urls),

    # Site client public
    path('', include('restaurants.urls')),
    path('base/', include('base.urls')),
    path('accounts/', include('accounts.urls')),
    path('menu/', include('menu.urls')),
    path('cart/', include('cart.urls')),
    path('orders/', include('orders.urls')),
    path('delivery/', include('delivery.urls')),
    path('payements/', include('payements.urls')),
    path('notifications/', include('notifications.urls')),
    path('reviews/', include('reviews.urls')),

    # API REST (Django REST Framework)
    # path('api/', include('api.urls')),  # À activer à la Phase 2

    # Back-office ERP staff
    path('staff/', include('staff.urls')),

]

# Serving des fichiers media en développement (DEBUG=True uniquement)
# En production, ce sera géré par Nginx/Apache
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
