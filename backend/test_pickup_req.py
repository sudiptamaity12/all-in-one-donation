import requests

# Assuming the backend is running at localhost:8000
# First login as NGO to get a token. If it fails, maybe I need to create one first.
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from core.models import NGOProfile
from donations.models import Donation, Claim

User = get_user_model()
ngo, _ = User.objects.get_or_create(username='ngo_test_500', email='ngo500@x.com', is_ngo=True)
ngo.set_password('password')
ngo.save()
NGOProfile.objects.get_or_create(user=ngo, verification_status='VERIFIED')

donor, _ = User.objects.get_or_create(username='donor_test_500', email='donor500@x.com')
donation, _ = Donation.objects.get_or_create(donor=donor, title='Test', description='T', category='FOOD')
Claim.objects.get_or_create(donation=donation, ngo=ngo, defaults={'status': 'APPROVED'})
Claim.objects.filter(donation=donation, ngo=ngo).update(status='APPROVED')

# Now do HTTP request
res_login = requests.post('http://127.0.0.1:8000/api/users/login/', json={'username': 'ngo_test_500', 'password': 'password'})
token = res_login.json().get('access')

print(f"Token: {token}")

res = requests.post(f'http://127.0.0.1:8000/api/donations/{donation.id}/schedule_pickup/', json={'pickup_date': '2026-10-01'}, headers={'Authorization': f'Bearer {token}'})
print(f"Status: {res.status_code}")
print(f"Response: {res.text}")
