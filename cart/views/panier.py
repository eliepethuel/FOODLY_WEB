"""
Vues du panier : page HTML + endpoints API AJAX.
"""
import json
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from menu.models import Plat
from cart.models import Panier, ArticlePanier
from cart.services import get_or_create_panier, panier_to_dict


def panier(request):
    """Page panier — rendu HTML."""
    p = get_or_create_panier(request)
    return render(request, 'cart/panier.html', {'panier': p})


# ─── API AJAX ────────────────────────────────────────────────────────────────

def api_panier_get(request):
    """GET /cart/api/ — Retourne le panier en JSON."""
    p = get_or_create_panier(request)
    return JsonResponse(panier_to_dict(p))


@require_http_methods(["POST"])
def api_panier_ajouter(request):
    """POST /cart/api/add/ — Ajoute un plat au panier."""
    try:
        data = json.loads(request.body)
        plat_id = int(data.get('plat_id', 0))
        quantite = int(data.get('quantite', 1))
    except (ValueError, KeyError):
        return JsonResponse({'error': 'Données invalides'}, status=400)

    try:
        plat = Plat.objects.get(id=plat_id, disponible=True)
    except Plat.DoesNotExist:
        return JsonResponse({'error': 'Plat non trouvé ou indisponible'}, status=404)

    p = get_or_create_panier(request)
    article, created = ArticlePanier.objects.get_or_create(
        panier=p, plat=plat,
        defaults={'quantite': quantite}
    )
    if not created:
        article.quantite += quantite
        article.save()

    return JsonResponse({
        'success': True,
        'message': f'{plat.nom} ajouté au panier',
        'panier': panier_to_dict(p)
    })


@require_http_methods(["POST"])
def api_panier_modifier(request):
    """POST /cart/api/update/ — Modifie la quantité d'un article."""
    try:
        data = json.loads(request.body)
        article_id = int(data.get('article_id', 0))
        quantite = int(data.get('quantite', 1))
    except (ValueError, KeyError):
        return JsonResponse({'error': 'Données invalides'}, status=400)

    p = get_or_create_panier(request)
    try:
        article = ArticlePanier.objects.get(id=article_id, panier=p)
    except ArticlePanier.DoesNotExist:
        return JsonResponse({'error': 'Article non trouvé'}, status=404)

    if quantite <= 0:
        article.delete()
    else:
        article.quantite = quantite
        article.save()

    return JsonResponse({'success': True, 'panier': panier_to_dict(p)})


@require_http_methods(["POST"])
def api_panier_supprimer(request):
    """POST /cart/api/remove/ — Supprime un article du panier."""
    try:
        data = json.loads(request.body)
        article_id = int(data.get('article_id', 0))
    except (ValueError, KeyError):
        return JsonResponse({'error': 'Données invalides'}, status=400)

    p = get_or_create_panier(request)
    ArticlePanier.objects.filter(id=article_id, panier=p).delete()
    return JsonResponse({'success': True, 'panier': panier_to_dict(p)})


@require_http_methods(["POST"])
def api_panier_vider(request):
    """POST /cart/api/clear/ — Vide complètement le panier."""
    p = get_or_create_panier(request)
    p.articles.all().delete()
    return JsonResponse({'success': True, 'panier': panier_to_dict(p)})
