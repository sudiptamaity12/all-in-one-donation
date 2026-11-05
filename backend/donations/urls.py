from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CampaignViewSet, DonationViewSet, PaymentConfigViewSet, MoneyDonationViewSet, 
    AdminMoneyDonationViewSet, AdminPaymentConfigViewSet,
    BloodDonorProfileViewSet, BloodRequestViewSet, BloodDonationResponseViewSet, 
    BloodDonationAppointmentViewSet, AdminBloodRequestViewSet,
    ItemDonationLogViewSet, ConversationViewSet, MessageViewSet, NotificationViewSet
)

router = DefaultRouter()
router.register(r'campaigns', CampaignViewSet)
router.register(r'donations', DonationViewSet)
router.register(r'payment-config', PaymentConfigViewSet, basename='payment-config')
router.register(r'money-donations', MoneyDonationViewSet, basename='money-donations')
router.register(r'admin/money-donations', AdminMoneyDonationViewSet, basename='admin-money-donations')
router.register(r'admin/payment-config', AdminPaymentConfigViewSet, basename='admin-payment-config')
router.register(r'item-donation-logs', ItemDonationLogViewSet, basename='item-donation-logs')
router.register(r'conversations', ConversationViewSet, basename='conversations')
router.register(r'messages', MessageViewSet, basename='messages')
router.register(r'notifications', NotificationViewSet, basename='notifications')

# Blood Donation Routes
router.register(r'blood-profiles', BloodDonorProfileViewSet, basename='blood-profiles')
router.register(r'blood-requests', BloodRequestViewSet, basename='blood-requests')
router.register(r'blood-responses', BloodDonationResponseViewSet, basename='blood-responses')
router.register(r'blood-appointments', BloodDonationAppointmentViewSet, basename='blood-appointments')
router.register(r'admin/blood-requests', AdminBloodRequestViewSet, basename='admin-blood-requests')

urlpatterns = [
    path('', include(router.urls)),
]
