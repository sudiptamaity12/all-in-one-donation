import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from donations.models import BloodRequest

req = BloodRequest.objects.get(hospital_name__icontains='R.G KOR')
print(f"ID: {req.id}")
print(f"NGO: {req.ngo.username}")
print(f"Status: {req.status}")
print(f"Verification: {req.verification_status}")
print(f"Created: {req.created_at}")
