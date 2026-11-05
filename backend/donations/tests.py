from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from core.models import NGOProfile
from .models import Donation, Claim, MoneyDonation, BloodRequest, Conversation, Message, ItemDonationLog, Notification

User = get_user_model()

class DonationTrackingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Users
        self.donor1 = User.objects.create_user(username='donor1', password='pw')
        self.donor2 = User.objects.create_user(username='donor2', password='pw')
        
        self.ngo1 = User.objects.create_user(username='ngo1', password='pw', is_ngo=True)
        NGOProfile.objects.create(user=self.ngo1, verification_status='VERIFIED', organization_name='NGO 1')
        
        self.ngo2 = User.objects.create_user(username='ngo2', password='pw', is_ngo=True)
        NGOProfile.objects.create(user=self.ngo2, verification_status='VERIFIED', organization_name='NGO 2')
        
        # Donations
        self.donation1 = Donation.objects.create(
            donor=self.donor1, category='FOOD', title='Food 1', status='AVAILABLE',
            donor_name="Donor 1 Name", donor_address="Donor 1 Address"
        )
        self.donation2 = Donation.objects.create(
            donor=self.donor2, category='CLOTHES', title='Clothes 2', status='AVAILABLE'
        )
        
        # Claim
        self.claim1 = Claim.objects.create(donation=self.donation1, ngo=self.ngo1, status='APPROVED')
        self.donation1.status = 'CLAIMED'
        self.donation1.save()

    def test_donor_can_view_own_donation(self):
        self.client.force_authenticate(user=self.donor1)
        response = self.client.get(reverse('donation-detail', args=[self.donation1.id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('donor_address', response.data)
        self.assertIsNotNone(response.data.get('donor_address'))

    def test_donor_cannot_view_another_donors_sensitive_info(self):
        self.client.force_authenticate(user=self.donor2)
        response = self.client.get(reverse('donation-detail', args=[self.donation1.id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Sensitive info should be hidden
        self.assertNotIn('donor_address', response.data)

    def test_ngo_can_view_claimed_donation_sensitive_info(self):
        self.client.force_authenticate(user=self.ngo1)
        response = self.client.get(reverse('donation-detail', args=[self.donation1.id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('donor_address', response.data)

    def test_ngo_cannot_view_unclaimed_donation_sensitive_info(self):
        self.client.force_authenticate(user=self.ngo2)
        response = self.client.get(reverse('donation-detail', args=[self.donation1.id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertNotIn('donor_address', response.data)

    def test_unauthorized_users_cannot_reveal_donor_info(self):
        response = self.client.get(reverse('donation-detail', args=[self.donation1.id]))
        self.assertNotIn('donor_address', response.data)

    def test_donor_cannot_arbitrarily_change_status(self):
        self.client.force_authenticate(user=self.donor1)
        response = self.client.patch(reverse('donation-detail', args=[self.donation1.id]), {'status': 'COMPLETED'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.donation1.refresh_from_db()
        self.assertNotEqual(self.donation1.status, 'COMPLETED')

    def test_pickup_transitions_and_logs(self):
        self.client.force_authenticate(user=self.ngo1)
        response = self.client.post(reverse('donation-schedule-pickup', args=[self.donation1.id]), {
            'pickup_date': '2026-10-10'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.donation1.refresh_from_db()
        self.assertEqual(self.donation1.pickup_status, 'SCHEDULED')
        
        # Check logs
        self.assertTrue(ItemDonationLog.objects.filter(donation=self.donation1, action__icontains='Scheduled').exists())
        # Check notifications
        self.assertTrue(Notification.objects.filter(related_donation=self.donation1, notification_type='PICKUP_SCHEDULED').exists())

    def test_conversation_access(self):
        # Create conversation
        self.client.force_authenticate(user=self.donor1)
        response = self.client.post(reverse('conversations-list'), {'donation': self.donation1.id})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        conv_id = response.data['id']
        
        # NGO1 can see it
        self.client.force_authenticate(user=self.ngo1)
        response = self.client.get(reverse('conversations-detail', args=[conv_id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # NGO2 cannot see it (queryset filters)
        self.client.force_authenticate(user=self.ngo2)
        response = self.client.get(reverse('conversations-list'))
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 0)
        else:
            self.assertEqual(len(response.data), 0)

    def test_existing_donation_functionality(self):
        self.client.force_authenticate(user=self.donor1)
        response = self.client.post(reverse('donation-list'), {
            'category': 'FOOD', 'title': 'Test', 'description': 'Desc', 'donor_address': 'Addr'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(ItemDonationLog.objects.filter(action="Donation Created").exists())

    def test_existing_money_donation_functionality(self):
        self.client.force_authenticate(user=self.donor1)
        response = self.client.post(reverse('money-donations-list'), {
            'amount': '100.00', 
            'donor_name': 'Test Donor',
            'email': 'test@example.com',
            'phone': '1234567890'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_existing_blood_donation_functionality(self):
        self.client.force_authenticate(user=self.ngo1)
        response = self.client.post(reverse('blood-requests-list'), {
            'blood_group': 'O+', 
            'required_units': 2, 
            'hospital_name': 'Hosp',
            'hospital_address': 'Addr',
            'city': 'City',
            'area': 'Area',
            'required_by': '2026-12-12T12:00:00Z'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
