from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from orders.models.orders_model import Commande

@login_required(login_url='accounts:login')
def historique_view(request):
    commandes = Commande.objects.filter(utilisateur=request.user).order_by('-created_at')
    return render(request, 'orders/historique.html', {'commandes': commandes})
