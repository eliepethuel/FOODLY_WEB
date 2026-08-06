from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from orders.models.orders_model import Commande

class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        commandes = Commande.objects.filter(utilisateur=user).order_by('-created_at')[:5]
        commandes_data = []
        for cmd in commandes:
            commandes_data.append({
                'id': cmd.id,
                'status': cmd.statut,
                'total': float(cmd.total) if cmd.total else 0,
                'created_at': cmd.created_at.isoformat() if cmd.created_at else None
            })
        
        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'recent_orders': commandes_data
        })
