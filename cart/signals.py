"""
Signals cart : fusion automatique panier session → panier utilisateur à la connexion.
"""
from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver


@receiver(user_logged_in)
def fusionner_panier_a_connexion(sender, request, user, **kwargs):
    """
    À la connexion, si un panier session existe, on le fusionne
    dans le panier de l'utilisateur, puis on supprime le panier session.
    """
    from cart.services import merge_session_cart_to_user
    try:
        merge_session_cart_to_user(request)
    except Exception:
        pass  # Ne jamais bloquer la connexion à cause du panier
