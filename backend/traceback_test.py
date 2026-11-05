import os, django, sys
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from donations.models import Donation
from django.contrib.auth import get_user_model

try:
    User = get_user_model()
    donor = User.objects.first()
    if not donor:
        donor = User.objects.create(username='test_traceback', email='t@example.com')
    
    d = Donation(donor=donor, title='Traceback', description='T', category='FOOD')
    # This simulates what the view did:
    d.pickup_date = '2026-10-01T14:30'
    d.save()
except Exception as e:
    import traceback
    traceback.print_exc()
