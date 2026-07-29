"""
Décorateurs de contrôle d'accès pour le back-office ERP Staff.
Usage :
    @role_required('admin', 'caissier')
    def ma_vue(request): ...
"""
from functools import wraps
from django.shortcuts import redirect
from django.contrib import messages


def role_required(*roles):
    """
    Vérifie que l'utilisateur est connecté ET possède l'un des rôles requis.
    Redirige vers /staff/login/ sinon.
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if not request.user.is_authenticated:
                messages.warning(request, "Connectez-vous pour accéder au back-office.")
                return redirect('staff:login')
            try:
                profil = request.user.profil
                if profil.role not in roles and not request.user.is_superuser:
                    messages.error(request, "Accès refusé : vous n'avez pas les permissions nécessaires.")
                    return redirect('staff:dashboard')
            except Exception:
                if not request.user.is_superuser:
                    return redirect('staff:login')
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def staff_required(view_func):
    """Accès à tout employé staff (admin, serveur, cuisinier, caissier, livreur)."""
    return role_required('admin', 'serveur', 'cuisinier', 'caissier', 'livreur')(view_func)
