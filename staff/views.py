"""
Vues du back-office ERP Staff.
"""
import json
from datetime import date, timedelta, datetime
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.http import JsonResponse
from django.db.models import Sum, Count, Q
from django.utils import timezone

from staff.decorators import staff_required, role_required
from orders.models import Commande, ArticleCommande
from menu.models import Plat, CategorieMenu
from restaurants.models import Restaurant, Table
from accounts.models import ProfilUtilisateur
from stock.models import Ingredient


def staff_login(request):
    if request.user.is_authenticated:
        return redirect('staff:dashboard')
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user:
            try:
                profil = user.profil
                if profil.est_staff or user.is_superuser:
                    login(request, user)
                    return redirect('staff:dashboard')
                else:
                    messages.error(request, "Accès réservé au personnel du restaurant.")
            except Exception:
                if user.is_superuser:
                    login(request, user)
                    return redirect('staff:dashboard')
                messages.error(request, "Profil introuvable.")
        else:
            messages.error(request, "Identifiants incorrects.")
    return render(request, 'staff/login.html')


def staff_logout(request):
    logout(request)
    return redirect('staff:login')


@staff_required
def dashboard(request):
    """Vue principale du dashboard admin."""
    today = date.today()
    restaurant = Restaurant.objects.first()
    context = {
        'page': 'dashboard',
        'restaurant': restaurant,
        'today': today,
    }
    return render(request, 'staff/dashboard.html', context)


@staff_required
def api_kpis(request):
    """
    GET /staff/api/kpis/
    Retourne les KPIs du jour en JSON — appelé par le dashboard toutes les 30s.
    """
    today = date.today()
    now = timezone.now()

    # Commandes du jour
    commandes_today = Commande.objects.filter(created_at__date=today)

    # CA du jour (commandes payées)
    ca_today = commandes_today.filter(statut='payee').aggregate(
        total=Sum('prix_total'))['total'] or 0

    # CA de la semaine
    week_start = today - timedelta(days=today.weekday())
    ca_week = Commande.objects.filter(
        created_at__date__gte=week_start, statut='payee'
    ).aggregate(total=Sum('prix_total'))['total'] or 0

    # Comptes par statut
    en_attente = commandes_today.filter(statut='nouvelle').count()
    en_prep = commandes_today.filter(statut='en_preparation').count()
    pretes = commandes_today.filter(statut='prete').count()

    # Clients uniques aujourd'hui
    clients_today = commandes_today.filter(
        utilisateur__isnull=False
    ).values('utilisateur').distinct().count()

    # Ruptures de stock
    ruptures = Ingredient.objects.filter(
        quantite_stock__lte=models_stock_min()
    ).count()

    # Ventes par heure (courbe)
    ventes_heure = []
    for h in range(24):
        debut = now.replace(hour=h, minute=0, second=0, microsecond=0)
        fin = debut + timedelta(hours=1)
        total_h = Commande.objects.filter(
            created_at__gte=debut, created_at__lt=fin, statut='payee'
        ).aggregate(t=Sum('prix_total'))['t'] or 0
        ventes_heure.append({'heure': f'{h:02d}h', 'ca': float(total_h)})

    # Top 5 plats du jour
    top_plats = ArticleCommande.objects.filter(
        commande__created_at__date=today
    ).values('plat__nom').annotate(
        nb=Sum('quantite')
    ).order_by('-nb')[:5]

    # CA 7 derniers jours
    ca_7j = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        total_j = Commande.objects.filter(
            created_at__date=d, statut='payee'
        ).aggregate(t=Sum('prix_total'))['t'] or 0
        ca_7j.append({'date': d.strftime('%d/%m'), 'ca': float(total_j)})

    return JsonResponse({
        'ca_today': float(ca_today),
        'ca_week': float(ca_week),
        'commandes_today': commandes_today.count(),
        'clients_today': clients_today,
        'en_attente': en_attente,
        'en_preparation': en_prep,
        'pretes': pretes,
        'ruptures_stock': ruptures,
        'ventes_heure': ventes_heure,
        'top_plats': list(top_plats),
        'ca_7j': ca_7j,
    })


def models_stock_min():
    """Helper pour éviter une importation circulaire."""
    from django.db.models import F
    return F('stock_minimum')


# ─── Gestion des Commandes (staff) ───────────────────────────────────────────

@staff_required
def commandes_list(request):
    from orders.models import Commande
    statut = request.GET.get('statut', '')
    commandes = Commande.objects.select_related('table', 'utilisateur', 'serveur')
    if statut:
        commandes = commandes.filter(statut=statut)
    commandes = commandes.order_by('-created_at')[:100]
    statuts = Commande.STATUT_CHOICES
    return render(request, 'staff/commandes.html', {
        'commandes': commandes, 'statut_filtre': statut,
        'statuts': statuts, 'page': 'commandes'
    })



# ─── Cuisine WebSocket ───────────────────────────────────────────────────────

@role_required('admin', 'cuisinier', 'serveur')
def cuisine(request):
    """Interface cuisine Kanban."""
    nouvelles = Commande.objects.filter(statut='nouvelle').order_by('created_at')
    en_prep = Commande.objects.filter(statut='en_preparation').order_by('created_at')
    pretes = Commande.objects.filter(statut='prete').order_by('created_at')
    return render(request, 'staff/cuisine.html', {
        'nouvelles': nouvelles,
        'en_preparation': en_prep,
        'pretes': pretes,
        'page': 'cuisine',
    })


@role_required('admin', 'cuisinier', 'serveur')
def api_changer_statut_commande(request, commande_id):
    """POST /staff/api/commande/<id>/statut/ — Change le statut d'une commande."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Méthode non autorisée'}, status=405)
    try:
        data = json.loads(request.body)
        nouveau_statut = data.get('statut')
        commande = Commande.objects.get(id=commande_id)
        statuts_valides = ['nouvelle', 'acceptee', 'en_preparation', 'prete', 'servie', 'payee', 'terminee', 'annulee']
        if nouveau_statut not in statuts_valides:
            return JsonResponse({'error': 'Statut invalide'}, status=400)
        commande.statut = nouveau_statut
        commande.save()

        # Mettre à jour l'état de la table si commande terminée/annulée
        if nouveau_statut in ('terminee', 'annulee') and commande.table:
            commande.table.etat = 'nettoyage'
            commande.table.save()

        # Broadcast WebSocket (si Channels activé)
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

        return JsonResponse({'success': True, 'statut': commande.statut, 'numero': commande.numero})
    except Commande.DoesNotExist:
        return JsonResponse({'error': 'Commande non trouvée'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ─── Plan de salle ───────────────────────────────────────────────────────────

@role_required('admin', 'serveur')
def plan_salle(request):
    restaurant = Restaurant.objects.first()
    tables = Table.objects.filter(restaurant=restaurant).order_by('numero')
    return render(request, 'staff/plan_salle.html', {
        'tables': tables, 'restaurant': restaurant, 'page': 'tables'
    })


@role_required('admin', 'serveur')
def api_tables(request):
    """GET /staff/api/tables/ — État de toutes les tables en JSON."""
    restaurant = Restaurant.objects.first()
    tables = Table.objects.filter(restaurant=restaurant).values(
        'id', 'numero', 'capacite', 'etat', 'position_x', 'position_y'
    )
    return JsonResponse({'tables': list(tables)})


@role_required('admin', 'serveur')
def api_table_etat(request, table_id):
    """POST /staff/api/table/<id>/etat/ — Change l'état d'une table."""
    if request.method != 'POST':
        return JsonResponse({'error': 'Méthode non autorisée'}, status=405)
    try:
        data = json.loads(request.body)
        table = Table.objects.get(id=table_id)
        table.etat = data.get('etat', table.etat)
        table.save()
        return JsonResponse({'success': True, 'etat': table.etat})
    except Table.DoesNotExist:
        return JsonResponse({'error': 'Table non trouvée'}, status=404)


# ─── Caisse ─────────────────────────────────────────────────────────────────

@role_required('admin', 'caissier')
def caisse(request):
    commandes_a_encaisser = Commande.objects.filter(
        statut='servie'
    ).select_related('table', 'utilisateur').order_by('created_at')
    restaurant = Restaurant.objects.first()
    return render(request, 'staff/caisse.html', {
        'commandes': commandes_a_encaisser,
        'restaurant': restaurant,
        'page': 'caisse',
    })


# ─── Gestion Menu ────────────────────────────────────────────────────────────

@role_required('admin')
def gestion_menu(request):
    categories = CategorieMenu.objects.prefetch_related('plats').order_by('ordre')
    return render(request, 'staff/menu.html', {
        'categories': categories, 'page': 'menu'
    })


# ─── Gestion Stock ───────────────────────────────────────────────────────────

@role_required('admin', 'cuisinier')
def gestion_stock(request):
    from stock.models import Ingredient, MouvementStock
    from django.db.models import F
    ingredients = Ingredient.objects.order_by('nom')
    ruptures = ingredients.filter(quantite_stock__lte=F('stock_minimum'))
    mouvements = MouvementStock.objects.select_related('ingredient', 'fait_par').order_by('-created_at')[:50]
    return render(request, 'staff/stock.html', {
        'ingredients': ingredients,
        'ruptures': ruptures,
        'mouvements': mouvements,
        'page': 'stock',
    })


# ─── Réservations ────────────────────────────────────────────────────────────

@role_required('admin', 'serveur')
def reservations(request):
    from reservations.models import Reservation
    today = date.today()
    resas = Reservation.objects.filter(date__gte=today).order_by('date', 'heure')
    return render(request, 'staff/reservations.html', {
        'reservations': resas, 'page': 'reservations'
    })


# ─── Rapport simplifié ───────────────────────────────────────────────────────

@role_required('admin')
def rapports(request):
    today = date.today()
    debut = today - timedelta(days=29)
    commandes_30j = Commande.objects.filter(
        created_at__date__gte=debut, statut='payee'
    )
    ca_30j = commandes_30j.aggregate(total=Sum('prix_total'))['total'] or 0
    nb_commandes = commandes_30j.count()
    panier_moyen = ca_30j / nb_commandes if nb_commandes else 0
    return render(request, 'staff/rapports.html', {
        'ca_30j': ca_30j,
        'nb_commandes': nb_commandes,
        'panier_moyen': panier_moyen,
        'page': 'rapports',
    })
