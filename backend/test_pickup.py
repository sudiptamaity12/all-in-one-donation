import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from donations.models import Donation, Claim, Notification
from core.models import NGOProfile
from rest_framework.test import APIClient
import traceback

User = get_user_model()
try:
    # Set up Donor
    donor, _ = User.objects.get_or_create(username='test_donor_pickup', email='pickup@example.com')

    # Set up NGO
    ngo, _ = User.objects.get_or_create(username='test_ngo_pickup', email='ngo_pickup@example.com', is_ngo=True)
    NGOProfile.objects.get_or_create(user=ngo, verification_status='VERIFIED')

    # Set up Donation
    donation, _ = Donation.objects.get_or_create(donor=donor, title='Test Pickup', description='Test', category='FOOD')
    donation_id = donation.id

    # Set up Claim
    Claim.objects.get_or_create(donation=donation, ngo=ngo, defaults={'status': 'APPROVED'})
    Claim.objects.filter(donation=donation, ngo=ngo).update(status='APPROVED')

    client = APIClient()
    client.force_authenticate(user=ngo)

    print(f"Testing POST /api/donations/{donation_id}/schedule_pickup/ ...")
    res = client.post(f'/api/donations/{donation_id}/schedule_pickup/', {
        'pickup_date': '2026-10-01'
    }, format='json')

    print(f"Status: {res.status_code}")
    print(f"Body: {res.content}")

except Exception as e:
    traceback.print_exc()
