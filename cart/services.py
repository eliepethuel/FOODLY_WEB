"""
Service CartService : logique hybride panier session/utilisateur.

- Visiteur non connecté  → panier lié à la session Django
- Client connecté        → panier lié à l'utilisateur Django
- À la connexion         → fusion automatique (mergeSessionCartToUser)
"""
from cart.models import Panier, ArticlePanier
from menu.models import Plat


def get_or_create_panier(request):
    """
    Retourne le panier de la requête.
    Crée le panier s'il n'existe pas encore.
    """
    if request.user.is_authenticated:
        panier, _ = Panier.objects.get_or_create(utilisateur=request.user)
    else:
        if not request.session.session_key:
            request.session.create()
        session_key = request.session.session_key
        panier, _ = Panier.objects.get_or_create(session_key=session_key)
    return panier


def merge_session_cart_to_user(request):
    """
    Fusionne le panier session (visiteur) vers le panier utilisateur (connecté).
    Appelé automatiquement au signal user_logged_in.
    """
    if not request.session.session_key:
        return

    try:
        session_panier = Panier.objects.get(session_key=request.session.session_key)
    except Panier.DoesNotExist:
        return

    user_panier, _ = Panier.objects.get_or_create(utilisateur=request.user)

    for article in session_panier.articles.all():
        existing = user_panier.articles.filter(plat=article.plat).first()
        if existing:
            existing.quantite += article.quantite
            existing.save()
        else:
            ArticlePanier.objects.create(
                panier=user_panier,
                plat=article.plat,
                quantite=article.quantite
            )

    session_panier.delete()


def panier_to_dict(panier):
    """Convertit un Panier en dictionnaire JSON-serializable."""
    articles = []
    for a in panier.articles.select_related('plat').all():
        articles.append({
            'id': a.id,
            'plat_id': a.plat.id,
            'nom': a.plat.nom,
            'prix_unitaire': float(a.plat.prix),
            'quantite': a.quantite,
            'prix_total': float(a.prix_total),
            'image': a.plat.image.url if a.plat.image else '',
        })
    return {
        'articles': articles,
        'total': float(panier.total),
        'nombre_articles': panier.nombre_articles,
    }
