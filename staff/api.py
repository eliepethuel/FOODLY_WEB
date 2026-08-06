import json
from datetime import date, timedelta
from django.db.models import Sum, F
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from orders.models import Commande, ArticleCommande
from stock.models import Ingredient
from restaurants.models import Restaurant, Table

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_kpis(request):
    """
    GET /api/staff/kpis/
    Retourne les KPIs du jour.
    """
    if not request.user.is_staff:
        return Response({'error': 'Non autorisé'}, status=403)
        
    today = date.today()
    now = timezone.now()

    commandes_today = Commande.objects.filter(created_at__date=today)
    ca_today = commandes_today.filter(statut='payee').aggregate(total=Sum('prix_total'))['total'] or 0

    week_start = today - timedelta(days=today.weekday())
    ca_week = Commande.objects.filter(created_at__date__gte=week_start, statut='payee').aggregate(total=Sum('prix_total'))['total'] or 0

    en_attente = commandes_today.filter(statut='nouvelle').count()
    en_prep = commandes_today.filter(statut='en_preparation').count()
    pretes = commandes_today.filter(statut='prete').count()

    clients_today = commandes_today.filter(utilisateur__isnull=False).values('utilisateur').distinct().count()

    ruptures = Ingredient.objects.filter(quantite_stock__lte=F('stock_minimum')).count()

    ventes_heure = []
    for h in range(24):
        debut = now.replace(hour=h, minute=0, second=0, microsecond=0)
        fin = debut + timedelta(hours=1)
        total_h = Commande.objects.filter(created_at__gte=debut, created_at__lt=fin, statut='payee').aggregate(t=Sum('prix_total'))['t'] or 0
        ventes_heure.append({'heure': f'{h:02d}h', 'ca': float(total_h)})

    top_plats = list(ArticleCommande.objects.filter(commande__created_at__date=today).values('plat__nom').annotate(nb=Sum('quantite')).order_by('-nb')[:5])

    ca_7j = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        total_j = Commande.objects.filter(created_at__date=d, statut='payee').aggregate(t=Sum('prix_total'))['t'] or 0
        ca_7j.append({'date': d.strftime('%d/%m'), 'ca': float(total_j)})

    return Response({
        'ca_today': float(ca_today),
        'ca_week': float(ca_week),
        'commandes_today': commandes_today.count(),
        'clients_today': clients_today,
        'en_attente': en_attente,
        'en_preparation': en_prep,
        'pretes': pretes,
        'ruptures_stock': ruptures,
        'ventes_heure': ventes_heure,
        'top_plats': top_plats,
        'ca_7j': ca_7j,
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_changer_statut_commande(request, commande_id):
    if not request.user.is_staff:
        return Response({'error': 'Non autorisé'}, status=403)
        
    try:
        nouveau_statut = request.data.get('statut')
        commande = Commande.objects.get(id=commande_id)
        statuts_valides = ['nouvelle', 'acceptee', 'en_preparation', 'prete', 'servie', 'payee', 'terminee', 'annulee']
        
        if nouveau_statut not in statuts_valides:
            return Response({'error': 'Statut invalide'}, status=400)
            
        commande.statut = nouveau_statut
        commande.save()

        if nouveau_statut in ('terminee', 'annulee') and commande.table:
            commande.table.etat = 'nettoyage'
            commande.table.save()

        try:
            from channels.layers import get_channel_layer
            from asgiref.sync import async_to_sync
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'cuisine_commandes',
                    {
                        'type': 'commande_update',
                        'commande_id': commande.id,
                        'numero': commande.numero,
                        'statut': commande.statut,
                    }
                )
        except Exception:
            pass

        return Response({'success': True, 'statut': commande.statut, 'numero': commande.numero})
    except Commande.DoesNotExist:
        return Response({'error': 'Commande non trouvée'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_tables(request):
    if not request.user.is_staff:
        return Response({'error': 'Non autorisé'}, status=403)
    
    restaurant = Restaurant.objects.first()
    tables = Table.objects.filter(restaurant=restaurant).values(
        'id', 'numero', 'capacite', 'etat', 'position_x', 'position_y'
    )
    return Response({'tables': list(tables)})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_table_etat(request, table_id):
    if not request.user.is_staff:
        return Response({'error': 'Non autorisé'}, status=403)
        
    try:
        table = Table.objects.get(id=table_id)
        table.etat = request.data.get('etat', table.etat)
        table.save()
        return Response({'success': True, 'etat': table.etat})
    except Table.DoesNotExist:
        return Response({'error': 'Table non trouvée'}, status=404)
