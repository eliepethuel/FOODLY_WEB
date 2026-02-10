from django.shortcuts import render

def historique_view(request):
    return render(request, 'orders/historique.html')
