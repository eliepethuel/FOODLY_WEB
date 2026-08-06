from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from restaurants.models.restaurants_model import Restaurant, Table
from restaurants.serializers import RestaurantSerializer, TableSerializer

class RestaurantViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows restaurants to be viewed.
    """
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

class TableViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows tables to be viewed or edited.
    """
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
