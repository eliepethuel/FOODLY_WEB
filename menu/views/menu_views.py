from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from menu.models import CategorieMenu, Plat
from menu.serializers import PlatSerializer, CategorieMenuSerializer


def menu(request):
    """Vue principale du menu — passe les catégories au template pour les filtres."""
    categories = CategorieMenu.objects.filter(
        active=True
    ).prefetch_related('plats').order_by('ordre', 'nom')
    return render(request, 'menu/menu.html', {'categories': categories})


# ─── API REST ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def api_plats(request):
    """
    GET /api/menu/plats/
    Retourne tous les plats disponibles en JSON.
    Paramètres optionnels : ?categorie=<id>
    """
    plats = Plat.objects.filter(disponible=True, active=True).select_related('categorie')
    categorie_id = request.GET.get('categorie')
    if categorie_id:
        plats = plats.filter(categorie_id=categorie_id)
    serializer = PlatSerializer(plats, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_categories(request):
    """
    GET /api/menu/categories/
    Retourne toutes les catégories avec leurs plats.
    """
    categories = CategorieMenu.objects.filter(active=True).order_by('ordre', 'nom')
    serializer = CategorieMenuSerializer(categories, many=True, context={'request': request})
    return Response(serializer.data)
