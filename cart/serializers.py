from rest_framework import serializers
from cart.models.cart_model import Panier, ArticlePanier

class ArticlePanierSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticlePanier
        fields = '__all__'

class PanierSerializer(serializers.ModelSerializer):
    articles = ArticlePanierSerializer(many=True, read_only=True)
    
    class Meta:
        model = Panier
        fields = '__all__'
