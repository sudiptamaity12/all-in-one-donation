from rest_framework import serializers
from .models import User, NGOProfile

from django.db import transaction

class NGOProfileSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source='user.organization_name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = NGOProfile
        fields = '__all__'
        read_only_fields = ('user', 'verification_status', 'rejection_reason', 'verified_by', 'verified_at', 'submitted_at', 'updated_at')

    def validate_pan_number(self, value):
        if len(value) != 10 or not value.isalnum():
            raise serializers.ValidationError("PAN number must be a valid 10-digit alphanumeric code.")
        
        # Check uniqueness, excluding current instance
        qs = NGOProfile.objects.filter(pan_number=value.upper())
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("This PAN number is already registered by another NGO.")
            
        return value.upper()

    def validate_registration_number(self, value):
        if not value:
            return value
        qs = NGOProfile.objects.filter(registration_number=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("This registration number is already registered by another NGO.")
        return value

    def validate_registration_certificate(self, value):
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Registration certificate must be under 5MB.")
        ext = value.name.split('.')[-1].lower()
        if ext not in ['pdf', 'png', 'jpg', 'jpeg']:
            raise serializers.ValidationError("Registration certificate must be a PDF or an Image (PNG, JPG, JPEG).")
        return value

    def validate_pan_document(self, value):
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("PAN document file must be under 5MB.")
        ext = value.name.split('.')[-1].lower()
        if ext not in ['pdf', 'png', 'jpg', 'jpeg']:
            raise serializers.ValidationError("PAN document must be a PDF or an Image (PNG, JPG, JPEG).")
        return value

    def validate_ngo_logo(self, value):
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError("NGO logo must be under 2MB.")
        ext = value.name.split('.')[-1].lower()
        if ext not in ['png', 'jpg', 'jpeg']:
            raise serializers.ValidationError("NGO logo must be an Image (PNG, JPG, JPEG).")
        return value


class UserSerializer(serializers.ModelSerializer):
    ngo_status = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'is_ngo', 'is_corporate', 'organization_name', 'registration_number', 'ngo_status', 'is_staff', 'is_superuser', 'is_active', 'date_joined')

    def get_ngo_status(self, obj):
        if obj.is_ngo:
            try:
                profile = getattr(obj, 'ngo_profile', None)
                return profile.verification_status if profile else 'NOT_SUBMITTED'
            except Exception:
                return 'NOT_SUBMITTED'
        return None

class RegisterSerializer(serializers.ModelSerializer):
    isNgo = serializers.BooleanField(write_only=True, required=False, default=False)
    organizationName = serializers.CharField(write_only=True, required=False, allow_blank=True)
    registrationNumber = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'isNgo', 'organizationName', 'registrationNumber')
        extra_kwargs = {'password': {'write_only': True}}

    def validate(self, attrs):
        is_ngo = attrs.get('isNgo', False)
        org_name = attrs.get('organizationName', '')
        reg_number = attrs.get('registrationNumber', '')
        
        if is_ngo:
            if not org_name or not org_name.strip():
                raise serializers.ValidationError({"organizationName": "Organization name is required for NGOs."})
            if not reg_number or not reg_number.strip():
                raise serializers.ValidationError({"registrationNumber": "Registration number is required for NGOs."})
            
            # Check for duplicate registration numbers
            if User.objects.filter(registration_number=reg_number.strip()).exists():
                raise serializers.ValidationError({"registrationNumber": "This registration number is already registered."})
                
        return attrs
        
    @transaction.atomic
    def create(self, validated_data):
        is_ngo = validated_data.pop('isNgo', False)
        org_name = validated_data.pop('organizationName', '')
        reg_number = validated_data.pop('registrationNumber', '')
        
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            is_ngo=is_ngo,
            organization_name=org_name,
            registration_number=reg_number
        )
        return user


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)


class ResetPasswordSerializer(serializers.Serializer):
    verification_token = serializers.CharField()
    new_password = serializers.CharField(min_length=8)
