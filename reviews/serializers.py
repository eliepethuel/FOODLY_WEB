from rest_framework import serializers
from reviews.models.reviews_model import Avis

class AvisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Avis
        fields = '__all__'
