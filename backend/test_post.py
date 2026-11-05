import requests

# 1. Login as donor
res_login = requests.post('http://127.0.0.1:8000/api/users/login/', json={'username': 'test_donor_x', 'password': 'password123'})
if res_login.status_code != 200:
    # We might need to create the user if not exists, but let's assume the user has a token in localstorage
    pass

# Or just use the test client directly inside Django
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from donations.models import Donation, Conversation
from rest_framework.test import APIClient

User = get_user_model()
donor = User.objects.filter(is_ngo=False, is_corporate=False, is_superuser=False).first()
if not donor:
    donor = User.objects.create(username='test_donor_x2', email='x2@example.com')

donation = Donation.objects.filter(donor=donor).first()
if not donation:
    donation = Donation.objects.create(donor=donor, title='Test', description='Test', category='FOOD')

Conversation.objects.filter(donation=donation).delete()

client = APIClient()
client.force_authenticate(user=donor)

res = client.post('/api/conversations/', {'donation': donation.id}, format='json')
print(f"BODY: {res.data}")
