# pyrefly: ignore [missing-import]
from rest_framework import serializers
# pyrefly: ignore [missing-import]
from .models import Campaign, Donation, Claim
# pyrefly: ignore [missing-import]
from core.serializers import UserSerializer

# pyrefly: ignore [missing-import]
class CampaignSerializer(serializers.ModelSerializer):
    ngo_details = UserSerializer(source='ngo', read_only=True)

    class Meta:
        model = Campaign
        fields = '__all__'
        read_only_fields = ('ngo', 'created_at')

    # pyrefly: ignore [missing-import]
class DonationSerializer(serializers.ModelSerializer):
    # pyrefly: ignore [missing-import]
    donor_details = UserSerializer(source='donor', read_only=True)
    
    class Meta:
        model = Donation
        fields = '__all__'
        read_only_fields = ('donor', 'status', 'created_at', 'reference_id', 'pickup_status')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            data.pop('donor_address', None)
            data.pop('donor_details', None)
            return data

        user = request.user
        if user.is_staff or user.is_superuser or instance.donor == user:
            return data

        # For NGOs, check if they claimed this donation
        if getattr(user, 'is_ngo', False):
            has_claimed = Claim.objects.filter(donation=instance, ngo=user, status='APPROVED').exists()
            if not has_claimed:
                data.pop('donor_address', None)
                data.pop('donor_details', None)
                # Could also mask donor_name if strictly required, but usually display name is fine.
        else:
            # Other donors shouldn't see sensitive info
            data.pop('donor_address', None)
            data.pop('donor_details', None)
            
        return data

# pyrefly: ignore [missing-import]
class ClaimSerializer(serializers.ModelSerializer):
    # pyrefly: ignore [missing-import]
    donation_details = DonationSerializer(source='donation', read_only=True)
    # pyrefly: ignore [missing-import]
    ngo_details = UserSerializer(source='ngo', read_only=True)

    class Meta:
        model = Claim
        fields = '__all__'
        read_only_fields = ('ngo', 'status', 'created_at')

class ItemDonationLogSerializer(serializers.ModelSerializer):
    actor_details = UserSerializer(source='actor', read_only=True)
    class Meta:
        from .models import ItemDonationLog
        model = ItemDonationLog
        fields = '__all__'
        read_only_fields = ('donation', 'actor', 'timestamp')

class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    class Meta:
        from .models import Message
        model = Message
        fields = '__all__'
        read_only_fields = ('conversation', 'sender', 'created_at', 'read_at')

class ConversationSerializer(serializers.ModelSerializer):
    messages = MessageSerializer(many=True, read_only=True)
    class Meta:
        from .models import Conversation
        model = Conversation
        fields = '__all__'
        read_only_fields = ('created_at', 'closed_at')

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import Notification
        model = Notification
        fields = '__all__'
        read_only_fields = ('user', 'created_at')

class PaymentConfigSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import PaymentConfig
        model = PaymentConfig
        fields = '__all__'

class MoneyDonationSerializer(serializers.ModelSerializer):
    donor_details = UserSerializer(source='donor', read_only=True)
    verified_by_details = UserSerializer(source='verified_by', read_only=True)
    
    class Meta:
        from .models import MoneyDonation
        model = MoneyDonation
        fields = '__all__'
        read_only_fields = ('donor', 'payment_status', 'verification_notes', 'verified_by', 'verified_at', 'reference_id', 'created_at', 'updated_at')

    def validate_payment_screenshot(self, value):
        if value:
            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("Screenshot file size cannot exceed 5MB.")
            if not value.content_type.startswith('image/') and value.content_type != 'application/pdf':
                raise serializers.ValidationError("Invalid file type. Only images and PDFs are allowed.")
        return value

    def validate_transaction_id(self, value):
        from .models import MoneyDonation
        if value and str(value).strip():
            value = str(value).strip()
            if not self.instance:
                if MoneyDonation.objects.filter(transaction_id=value).exists():
                    raise serializers.ValidationError("This transaction ID has already been submitted.")
        return value

class DonationLogSerializer(serializers.ModelSerializer):
    changed_by_details = UserSerializer(source='changed_by', read_only=True)
    class Meta:
        from .models import DonationLog
        model = DonationLog
        fields = '__all__'
        read_only_fields = ('money_donation', 'changed_by', 'created_at')

class AdminRemarksSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import AdminRemarks
        model = AdminRemarks
        fields = '__all__'

# --- BLOOD DONATION SERIALIZERS ---
from .models import (
    BloodDonorProfile, BloodRequest, BloodDonationResponse, BloodDonationAppointment
)

class BloodDonorProfileSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    
    class Meta:
        model = BloodDonorProfile
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'updated_at')

class BloodRequestSerializer(serializers.ModelSerializer):
    ngo_details = UserSerializer(source='ngo', read_only=True)
    verified_by_details = UserSerializer(source='verified_by', read_only=True)
    
    class Meta:
        model = BloodRequest
        fields = '__all__'
        read_only_fields = ('ngo', 'verification_status', 'verified_by', 'verified_at', 'verification_remarks', 'status', 'created_at', 'updated_at')

class BloodDonationResponseSerializer(serializers.ModelSerializer):
    blood_request_details = BloodRequestSerializer(source='blood_request', read_only=True)
    donor_details = UserSerializer(source='donor', read_only=True)
    
    class Meta:
        model = BloodDonationResponse
        fields = '__all__'
        read_only_fields = ('donor', 'status', 'responded_at', 'updated_at')

class BloodDonationAppointmentSerializer(serializers.ModelSerializer):
    response_details = BloodDonationResponseSerializer(source='response', read_only=True)
    confirmed_by_details = UserSerializer(source='confirmed_by', read_only=True)
    
    class Meta:
        model = BloodDonationAppointment
        fields = '__all__'
        read_only_fields = ('status', 'confirmed_by', 'confirmed_at', 'completed_at', 'created_at', 'updated_at')
