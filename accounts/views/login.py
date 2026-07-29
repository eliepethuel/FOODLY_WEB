from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib import messages


def login_view(request):
    # Si déjà connecté → redirection
    if request.user.is_authenticated:
        return redirect('menu:menu')

    if request.method == "POST":
        action = request.POST.get("action")

        # ========================
        # CONNEXION
        # ========================
        if action == "login":
            email = request.POST.get("email", "").strip()
            password = request.POST.get("password", "")

            # Django utilise username → on cherche l'utilisateur par email
            try:
                user_obj = User.objects.get(email=email)
                user = authenticate(request, username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

            if user is not None:
                login(request, user)
                messages.success(request, f"Bienvenue, {user.first_name or user.username} !")
                return redirect("menu:menu")
            else:
                messages.error(request, "Email ou mot de passe incorrect.")

        # ========================
        # INSCRIPTION
        # ========================
        elif action == "signup":
            name = request.POST.get("name", "").strip()
            email = request.POST.get("email", "").strip()
            password = request.POST.get("password", "")

            if not name or not email or not password:
                messages.error(request, "Tous les champs sont obligatoires.")
            elif len(password) < 6:
                messages.error(request, "Le mot de passe doit contenir au moins 6 caractères.")
            elif User.objects.filter(email=email).exists():
                messages.error(request, "Cet email est déjà utilisé.")
            else:
                user = User.objects.create_user(
                    username=email,   # username = email pour l'unicité
                    email=email,
                    password=password,
                    first_name=name
                )
                login(request, user)
                messages.success(request, f"Compte créé avec succès ! Bienvenue, {name} !")
                return redirect("menu:menu")

    return render(request, 'accounts/login.html')


def logout_view(request):
    logout(request)
    messages.success(request, "Vous avez été déconnecté avec succès.")
    return redirect('accounts:login')
