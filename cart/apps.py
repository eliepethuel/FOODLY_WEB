from django.apps import AppConfig


class CartConfig(AppConfig):
    name = 'cart'

    def ready(self):
        import cart.signals  # noqa: F401 — active le signal de fusion à la connexion
