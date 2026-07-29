from rest_framework import serializers
from menu.models import Plat, CategorieMenu


class PlatSerializer(serializers.ModelSerializer):
    categorie_nom = serializers.CharField(source='categorie.nom', read_only=True)
    categorie_id = serializers.IntegerField(source='categorie.id', read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Plat
        fields = [
            'id', 'nom', 'description', 'prix',
            'image_url', 'disponible', 'temps_preparation',
            'calories', 'ordre', 'categorie_nom', 'categorie_id',
        ]

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        # Fallback image si aucune photo
        return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'


class CategorieMenuSerializer(serializers.ModelSerializer):
    plats = PlatSerializer(many=True, read_only=True)
    nombre_plats = serializers.SerializerMethodField()

    class Meta:
        model = CategorieMenu
        fields = ['id', 'nom', 'icone', 'ordre', 'plats', 'nombre_plats']

    def get_nombre_plats(self, obj):
        return obj.plats.filter(disponible=True, active=True).count()
