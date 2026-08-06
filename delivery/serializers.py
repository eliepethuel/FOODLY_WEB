from rest_framework import serializers
from delivery.models.delivery_model import Livraison

class LivraisonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Livraison
        fields = '__all__'
