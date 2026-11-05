import os, django, json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from django.test import Client
from core.models import User, NGOProfile

def run_trace():
    print("--- SCRIPT STARTED ---")
    user, _ = User.objects.get_or_create(username='admin_debugger', is_staff=True, is_superuser=True)
    ngo_user, _ = User.objects.get_or_create(username='ngo_debugger', email='debug@example.com')
    profile, _ = NGOProfile.objects.get_or_create(user=ngo_user)
    profile.verification_status = 'PENDING'
    profile.save()
    
    print('Initial profile status:', profile.verification_status)
    
    client = Client()
    client.force_login(user)
    
    payload = {'status': 'REJECTED', 'rejection_reason': 'Tracing the exact flow'}
    
    print('\n--- DURING REQUEST ---')
    response = client.patch(f'/api/users/admin/ngo-verify/{profile.id}/', data=json.dumps(payload), content_type='application/json')
    
    print('\n--- AFTER REQUEST ---')
    print('Response status code:', response.status_code)
    try:
        print('Response body:', response.content.decode('utf-8'))
    except Exception as e:
        print('Failed to decode body:', e)
    
    profile.refresh_from_db()
    print('\nFinal status in DB:', profile.verification_status)

if __name__ == '__main__':
    run_trace()
