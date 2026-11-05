import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from donations.models import BloodRequest

for r in BloodRequest.objects.all():
    print(f"ID: {r.id}, NGO: {r.ngo.username}, VerStatus: {r.verification_status}, Status: {r.status}, VerifiedBy: {r.verified_by.username if r.verified_by else 'None'}")
