from django.shortcuts import render

def panier_view(request):
    return render(request, 'cart/panier.html')
