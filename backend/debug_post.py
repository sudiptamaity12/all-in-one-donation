from django.contrib.auth import get_user_model
from donations.models import Donation, Conversation
from rest_framework.test import APIClient

User = get_user_model()
donor = User.objects.filter(is_ngo=False, is_corporate=False, is_superuser=False).first()

if not donor:
    donor = User.objects.create(username='test_donor_x', email='dx@example.com')

donation = Donation.objects.filter(donor=donor).first()
if not donation:
    donation = Donation.objects.create(donor=donor, title='Test', description='Test', category='FOOD')

Conversation.objects.filter(donation=donation).delete()

client = APIClient()
client.force_authenticate(user=donor)

res = client.post('/api/conversations/', {'donation': donation.id}, format='json')
print(f"Status Code: {res.status_code}")
print(f"Response Body: {res.data}")
