# pyrefly: ignore [missing-import]
import os
# pyrefly: ignore [missing-import]
import django

# pyrefly: ignore [missing-import]
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
# pyrefly: ignore [missing-import]
django.setup()

from core.models import User
from donations.models import Campaign, Donation

User.objects.all().delete()
Campaign.objects.all().delete()
Donation.objects.all().delete()

donor = User.objects.create_superuser(username='admin', email='admin@example.com', password='admin')
johndoe = User.objects.create_user(username='johndoe', email='john@example.com', password='password123', is_ngo=False)
helpinghands = User.objects.create_user(username='helpinghands', email='ngo@example.com', password='password123', is_ngo=True, organization_name='Helping Hands')

camp = Campaign.objects.create(title='Winter Blanket Drive', description='Providing blankets to the homeless', goal_amount=5000)

Donation.objects.create(category='CLOTHES', title='5 Winter Jackets', description='Brand new thick jackets', quantity='5 units', donor=johndoe, status='AVAILABLE')

print('\n✨ *** DATABASE SEEDED SUCCESSFULLY *** ✨')
print(f'👤 Users in DB: {User.objects.count()} (e.g. {User.objects.last().username})')
print(f'📢 Campaigns in DB: {Campaign.objects.count()} (e.g. {Campaign.objects.last().title})')
print(f'📦 Donations in DB: {Donation.objects.count()} (e.g. {Donation.objects.last().title})')
print('******************************************')
