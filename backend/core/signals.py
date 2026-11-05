# pyrefly: ignore [missing-import]
from django.db.models.signals import post_save
# pyrefly: ignore [missing-import]
from django.dispatch import receiver
from .models import User, NGOProfile

@receiver(post_save, sender=User)
def create_ngo_profile(sender, instance, created, **kwargs):
    # We DO NOT auto-create NGOProfile anymore.
    # It must only be created when the user explicitly submits the NGO Verification Form.
    # Otherwise, they are instantly marked as PENDING and skip the form.
    pass
