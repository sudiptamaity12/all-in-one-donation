import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from core.models import User
from donations.models import Donation, Claim, Conversation
from rest_framework.test import APIClient

client = APIClient()

# Get a donor
donor = User.objects.filter(is_ngo=False, is_corporate=False, is_staff=False).first()
if not donor:
    donor = User.objects.create(username='test_donor', email='donor@example.com')

client.force_authenticate(user=donor)

# Get or create a donation
donation = Donation.objects.filter(donor=donor).first()
if not donation:
    donation = Donation.objects.create(donor=donor, title='Test', description='Test', category='FOOD')

# Clean up any existing conversation
Conversation.objects.filter(donation=donation).delete()

# Test GET
res_get = client.get(f'/api/conversations/?donation={donation.id}')
print(f"GET Status: {res_get.status_code}")
print(f"GET Body: {res_get.data}")

# Test POST
res_post = client.post('/api/conversations/', {'donation': donation.id})
print(f"POST Status: {res_post.status_code}")
print(f"POST Body: {res_post.data}")
