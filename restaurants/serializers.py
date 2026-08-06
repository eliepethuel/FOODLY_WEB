from rest_framework import serializers
from restaurants.models.restaurants_model import Restaurant, Table

class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = '__all__'

class TableSerializer(serializers.ModelSerializer):
    etat_display = serializers.CharField(source='get_etat_display', read_only=True)

    class Meta:
        model = Table
        fields = '__all__'
