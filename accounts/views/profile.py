from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from orders.models.orders_model import Commande

@login_required(login_url='accounts:login')
def profile_view(request):
    # Récupérer les 5 dernières commandes de l'utilisateur
    commandes = Commande.objects.filter(utilisateur=request.user).order_by('-created_at')[:5]
    
    context = {
        'commandes': commandes,
        'has_orders': Commande.objects.filter(utilisateur=request.user).exists()
    }
    return render(request, 'accounts/profile.html', context)
