from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from reservations.models import Reservation
from reservations.serializers import ReservationSerializer

class ReservationViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Reservations to be viewed or edited.
    """
    queryset = Reservation.objects.all().order_by('-created_at')
    serializer_class = ReservationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            queryset = queryset.filter(client=self.request.user)
        return queryset
