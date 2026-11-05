import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from core.models import User
from donations.models import Donation, Claim, Conversation
from django.utils.functional import SimpleLazyObject

try:
    donor = User.objects.get(username='johndoe')
    ngo = User.objects.get(username='helpinghands')
    
    donation = Donation.objects.filter(donor=donor).first()
    if not donation:
        print("No donation found for johndoe")
        import sys
        sys.exit(0)

    request_user_donor = SimpleLazyObject(lambda: donor)
    
    print(f"donor == request_user_donor: {donation.donor == request_user_donor}")
    print(f"donor != request_user_donor: {donation.donor != request_user_donor}")
    print(f"donor.id == request_user_donor.id: {donation.donor.id == request_user_donor.id}")
except Exception as e:
    print(e)
