from django.shortcuts import render, redirect
from django.contrib import messages
from django.core.mail import send_mail
from django.conf import settings
from base.models import ContactMessage

def contact_view(request):
    if request.method == "POST":

        name = request.POST.get('name')
        email = request.POST.get('email')
        number = request.POST.get('number')
        message = request.POST.get('message')

        #Sauvegarde en base
        ContactMessage.objects.create(
            name=name,
            email=email,
            number=number,
            message=message
        )

        #Envoi email
        send_mail(
            subject="Nouveau message Foodly",
            message=f"""
            Nom: {name}
            Email: {email}
            Téléphone: {number}
            Message:{message}""" ,

            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[settings.EMAIL_HOST_USER],
            fail_silently=False,
        )

        messages.success(request, "Message envoyé avec succès.")
        return redirect('base:contact')

    return render(request, 'base/contact.html')
