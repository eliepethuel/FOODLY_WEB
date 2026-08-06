from rest_framework import serializers
from orders.models.orders_model import Commande, ArticleCommande

class ArticleCommandeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleCommande
        fields = '__all__'
        read_only_fields = ['prix_unitaire']

class CommandeSerializer(serializers.ModelSerializer):
    articles = ArticleCommandeSerializer(many=True, read_only=True)
    
    class Meta:
        model = Commande
        fields = '__all__'
