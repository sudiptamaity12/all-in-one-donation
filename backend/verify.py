import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from donations.models import Donation, Conversation
from rest_framework.test import APIClient
import sys

User = get_user_model()
donor = User.objects.filter(is_ngo=False, is_corporate=False, is_superuser=False).first()
if not donor:
    donor = User.objects.create(username='test_donor_verify', email='verify@example.com')

donation = Donation.objects.filter(donor=donor).first()
if not donation:
    donation = Donation.objects.create(donor=donor, title='Test Verification', description='Test', category='FOOD')

# Delete existing conversation so POST creates a new one
Conversation.objects.filter(donation=donation).delete()

client = APIClient()
client.force_authenticate(user=donor)

print(f"Testing GET...")
res_get = client.get(f'/api/conversations/?donation={donation.id}')
print(f"GET Status: {res_get.status_code}")

print(f"Testing POST...")
res_post = client.post('/api/conversations/', {'donation': donation.id}, format='json')
print(f"POST Status: {res_post.status_code}")
print(f"POST Body: {res_post.data}")

if res_post.status_code == 201:
    print("SUCCESS!")
else:
    print("FAILURE!")
    sys.exit(1)
