from django.shortcuts import render

def commande_view(request):
    return render(request, 'orders/commande.html')
