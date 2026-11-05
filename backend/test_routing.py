import os, django, json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.test import Client
from core.models import User
from donations.models import Donation, Claim, Conversation, Message
from rest_framework import status

def run_test():
    admin, _ = User.objects.get_or_create(username='admin_test2', is_staff=True, is_superuser=True)
    donor, _ = User.objects.get_or_create(username='donor_test', email='donor@example.com')
    other, _ = User.objects.get_or_create(username='other_test', email='other@example.com')
    
    # Create mock donation
    donation, _ = Donation.objects.get_or_create(title="Test Donation", donor=donor, status="AVAILABLE", category="FOOD", quantity="10", description="Test")
    
    client = Client()
    
    print("\n--- Testing Unauthorized ---")
    response = client.get(f'/api/donations/{donation.id}/logs/')
    print('Logs Unauth Code:', response.status_code) # Should be 401 or 403

    client.force_login(other)
    response = client.get(f'/api/donations/{donation.id}/logs/')
    print('Logs Other User Code:', response.status_code) # Should be 403
    
    print("\n--- Testing Authorized ---")
    client.force_login(donor)
    response = client.get(f'/api/donations/{donation.id}/logs/')
    print('Logs Donor Code:', response.status_code) # Should be 200
    
    response = client.get(f'/api/conversations/?donation={donation.id}')
    print('Conversations Donor Code:', response.status_code) # Should be 200
    
    # Create conversation
    conv, _ = Conversation.objects.get_or_create(donation=donation)
    response = client.get(f'/api/messages/?conversation={conv.id}')
    print('Messages Donor Code:', response.status_code) # Should be 200
    
    print("\n--- Test Creating Message ---")
    payload = {'conversation': conv.id, 'content': 'Hello'}
    response = client.post('/api/messages/', data=json.dumps(payload), content_type='application/json')
    print('Create Message Code:', response.status_code) # Should be 201

if __name__ == '__main__':
    run_test()
