
from pathlib import Path


# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


# Quick-start development settings - unsuitable for production
# See https://docs.djangoproject.com/en/6.0/howto/deployment/checklist/

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = 'django-insecure-jo9_r55y%779r7$o0lnsm)-pa-1=0)ow@$ww^meuq(1z_@dac+'

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1']



# Application definition

INSTALLED_APPS = [
    'jazzmin',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third-party apps
    'rest_framework',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'channels',
    
    # Custom apps — Site client
    'base.apps.BaseConfig',
    'accounts.apps.AccountsConfig',
    'restaurants.apps.RestaurantsConfig',
    'menu.apps.MenuConfig',
    'cart.apps.CartConfig',
    'orders.apps.OrdersConfig',
    'payements.apps.PayementsConfig',
    'delivery.apps.DeliveryConfig',
    'notifications.apps.NotificationsConfig',
    'reviews.apps.ReviewsConfig',

    # Custom apps — ERP back-office
    'stock.apps.StockConfig',
    'reservations.apps.ReservationsConfig',
    'staff.apps.StaffConfig',
]



MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',  # CORS : doit être avant CommonMiddleware
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / "templates" ],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'

# ASGI + Django Channels (WebSocket temps réel)
# Sera activé quand channels sera installé
ASGI_APPLICATION = 'backend.asgi.application'
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels.layers.InMemoryChannelLayer',  # dev sans Redis
    }
}



# Database
# https://docs.djangoproject.com/en/6.0/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'elp19129@gmail.com'
EMAIL_HOST_PASSWORD = 'dybv mcnw iyfp adln'



# Password validation
# https://docs.djangoproject.com/en/6.0/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/6.0/topics/i18n/

LANGUAGE_CODE = 'fr-fr'

TIME_ZONE = 'Africa/Abidjan'  # Côte d'Ivoire (UTC+0)


USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'
STATICFILES_DIRS = [BASE_DIR / 'static']

# Media files (images uploadées : photos de plats, avatars, QR codes, etc.)
# MEDIA_ROOT : dossier sur le disque où Django stocke les fichiers uploadés
# MEDIA_URL  : préfixe URL pour accéder à ces fichiers depuis le navigateur
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# CORS — Autorise les requêtes cross-origin depuis le front (AJAX/fetch)
CORS_ALLOWED_ORIGINS = [
    'http://localhost:8000',
    'http://127.0.0.1:8000',
]
CORS_ALLOW_CREDENTIALS = True  # Nécessaire pour envoyer les cookies de session

# Sessions — Utilisation des sessions DB (pour le panier visiteur)
SESSION_ENGINE = 'django.contrib.sessions.backends.db'
SESSION_COOKIE_AGE = 86400 * 7  # 7 jours

# Django REST Framework
from datetime import timedelta

REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
}

# SimpleJWT configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
}

# ==============================================================================
# JAZZMIN — Configuration complète du panel d'administration Foodly
# ==============================================================================
JAZZMIN_SETTINGS = {

    # ── Identité du site ────────────────────────────────────────────────────────
    'site_title':   'Foodly Admin',
    'site_header':  'Foodly',
    'site_brand':   '🍽️ Foodly ERP',
    'site_logo':    None,                         # Chemin vers le logo si disponible
    'site_logo_classes': 'img-circle',
    'site_icon':    None,
    'welcome_sign': 'Bienvenue dans l\'ERP Foodly — Bonne gestion !',
    'copyright':    'Foodly © 2025 — Côte d\'Ivoire',
    'search_model': ['auth.User', 'restaurants.Restaurant', 'orders.Commande', 'menu.Plat'],

    # ── Liens du menu supérieur ─────────────────────────────────────────────────
    'topmenu_links': [
        {'name': '🏠 Site public',   'url': '/',              'new_window': True},
        {'name': '📦 Commandes',     'url': '/admin/orders/commande/',     'permissions': ['orders.view_commande']},
        {'name': '🍴 Menu',          'url': '/admin/menu/plat/',           'permissions': ['menu.view_plat']},
        {'name': '📊 Stock',         'url': '/admin/stock/ingredient/',    'permissions': ['stock.view_ingredient']},
        {'name': '👤 Mon profil',    'url': 'account_change_password',    'new_window': False},
    ],

    # ── Menu utilisateur (en haut à droite) ────────────────────────────────────
    'usermenu_links': [
        {'name': 'Mon compte',  'url': 'account_change_password', 'icon': 'fas fa-user-lock'},
        {'name': 'Support',     'url': 'mailto:support@foodly.ci', 'new_window': True, 'icon': 'fas fa-headset'},
    ],

    # ── Sidebar ─────────────────────────────────────────────────────────────────
    'show_sidebar':           True,
    'navigation_expanded':    False,    # Sections repliées par défaut pour plus de clarté
    'hide_apps':              [],
    'hide_models':            [],
    'order_with_respect_to': [
        # Ordre d'apparition des apps dans la sidebar
        'auth',
        'accounts',
        'restaurants',
        'menu',
        'cart',
        'orders',
        'payements',
        'delivery',
        'reservations',
        'reviews',
        'notifications',
        'stock',
        'staff',
    ],

    # ── Liens personnalisés dans la sidebar ─────────────────────────────────────
    'custom_links': {
        'orders': [{
            'name':        'Tableau de bord commandes',
            'url':         '/admin/orders/commande/',
            'icon':        'fas fa-chart-bar',
            'permissions': ['orders.view_commande'],
        }],
        'stock': [{
            'name':        'Alertes de stock',
            'url':         '/admin/stock/ingredient/',
            'icon':        'fas fa-exclamation-triangle',
            'permissions': ['stock.view_ingredient'],
        }],
    },

    # ── Icônes par app & modèle ─────────────────────────────────────────────────
    'icons': {
        # Auth Django
        'auth':                         'fas fa-shield-alt',
        'auth.user':                    'fas fa-user-circle',
        'auth.Group':                   'fas fa-users',

        # Comptes utilisateurs
        'accounts':                     'fas fa-id-card',
        'accounts.ProfilUtilisateur':   'fas fa-user-tag',

        # Restaurants
        'restaurants':                  'fas fa-store',
        'restaurants.Restaurant':       'fas fa-utensils',
        'restaurants.Table':            'fas fa-chair',

        # Menu
        'menu':                         'fas fa-clipboard-list',
        'menu.CategorieMenu':           'fas fa-tags',
        'menu.Plat':                    'fas fa-drumstick-bite',

        # Panier
        'cart':                         'fas fa-shopping-basket',
        'cart.Panier':                  'fas fa-basket-shopping',
        'cart.ArticlePanier':           'fas fa-plus-circle',

        # Commandes
        'orders':                       'fas fa-receipt',
        'orders.Commande':              'fas fa-file-invoice',
        'orders.ArticleCommande':       'fas fa-list-ol',

        # Paiements
        'payements':                    'fas fa-money-bill-wave',
        'payements.Paiement':           'fas fa-credit-card',
        'payements.Facture':            'fas fa-file-invoice-dollar',

        # Livraison
        'delivery':                     'fas fa-motorcycle',
        'delivery.Livraison':           'fas fa-map-marked-alt',

        # Réservations
        'reservations':                 'fas fa-calendar-check',
        'reservations.Reservation':     'fas fa-calendar-alt',

        # Avis
        'reviews':                      'fas fa-star-half-alt',
        'reviews.Avis':                 'fas fa-comments',

        # Notifications
        'notifications':                'fas fa-bell',
        'notifications.Notification':   'fas fa-envelope-open-text',

        # Stock
        'stock':                        'fas fa-boxes',
        'stock.Ingredient':             'fas fa-box-open',
        'stock.Recette':                'fas fa-book-open',
        'stock.MouvementStock':         'fas fa-exchange-alt',

        # Staff
        'staff':                        'fas fa-hard-hat',
    },
    'default_icon_parents':  'fas fa-chevron-circle-right',
    'default_icon_children': 'fas fa-circle',

    # ── Comportement UI ─────────────────────────────────────────────────────────
    'related_modal_active':  True,     # Ouvrir les FK dans une modale
    'show_ui_builder':       False,    # Masquer le builder en production
    'changeform_format':     'horizontal_tabs',  # Onglets horizontaux dans les forms
    'changeform_format_overrides': {
        'auth.user':  'collapsible',
        'auth.group': 'vertical_tabs',
    },

    # ── Assets personnalisés ─────────────────────────────────────────────────────
    'custom_css': 'css/admin-custom.css',
    'custom_js':  None,
    'use_google_fonts_cdn': True,
}

# ── Thème Jazzmin (UI Builder) ──────────────────────────────────────────────────
JAZZMIN_UI_TWEAKS = {
    # Navbar
    'navbar_small_text':    False,
    'footer_small_text':    False,
    'body_small_text':      False,
    'brand_small_text':     False,

    # Couleurs
    'brand_colour':         'navbar-white',  # On met blanc pour laisser le CSS personnaliser
    'accent':               'accent-success', # Accent primaire vert
    'navbar':               'navbar-white navbar-light', # Navbar clair et propre
    'no_navbar_border':     True,
    'navbar_fixed':         True,             # Navbar fixe en haut
    'layout_boxed':         False,
    'footer_fixed':         False,
    'sidebar_fixed':        True,             # Sidebar fixe

    # Sidebar
    'sidebar':              'sidebar-light-success',  # Sidebar claire (SaaS style)
    'sidebar_nav_small_text':           False,
    'sidebar_disable_expand':           False,
    'sidebar_nav_child_indent':         True,
    'sidebar_nav_compact_style':        False,
    'sidebar_nav_legacy_style':         False,
    'sidebar_nav_flat_style':           True, # Style plus plat

    # Thème général AdminLTE
    'theme':                'lumen', # Base Bootstrap plus propre (sans grosses ombres)
    'dark_mode_theme':      'darkly',        # Thème sombre : darkly
    'button_classes': {
        'primary':   'btn-primary',
        'secondary': 'btn-secondary',
        'info':      'btn-info',
        'warning':   'btn-warning',
        'danger':    'btn-danger',
        'success':   'btn-success',
    },
    'actions_sticky_top': True,
}
