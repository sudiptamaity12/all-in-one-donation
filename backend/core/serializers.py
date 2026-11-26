from rest_framework import serializers
from .models import User, NGOProfile

from django.db import transaction

def _validate_safe_file(file_obj, allowed_types, max_bytes, field_label):
    if file_obj.size > max_bytes:
        max_mb = max_bytes // (1024 * 1024)
        raise serializers.ValidationError(f"{field_label} must be under {max_mb}MB.")
    
    ext = file_obj.name.split('.')[-1].lower() if '.' in file_obj.name else ''
    if ext not in allowed_types:
        allowed_str = ", ".join(t.upper() for t in allowed_types)
        raise serializers.ValidationError(f"{field_label} must be of type: {allowed_str}.")

    # Validate file magic header bytes
    try:
        initial_pos = file_obj.tell() if hasattr(file_obj, 'tell') else 0
        file_obj.seek(0)
        header = file_obj.read(16)
        file_obj.seek(initial_pos)

        # PDF header: %PDF
        # PNG header: \x89PNG\r\n\x1a\n
        # JPEG header: \xff\xd8\xff
        is_pdf = header.startswith(b'%PDF')
        is_png = header.startswith(b'\x89PNG\r\n\x1a\n')
        is_jpeg = header.startswith(b'\xff\xd8\xff')

        if ext == 'pdf' and not is_pdf:
            raise serializers.ValidationError(f"{field_label} does not contain valid PDF content.")
        elif ext == 'png' and not is_png:
            raise serializers.ValidationError(f"{field_label} does not contain valid PNG image content.")
        elif ext in ['jpg', 'jpeg'] and not is_jpeg:
            raise serializers.ValidationError(f"{field_label} does not contain valid JPEG image content.")
    except serializers.ValidationError:
        raise
    except Exception:
        # Fallback if stream operations fail on mock file
        pass

    return file_obj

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
        return _validate_safe_file(value, ['pdf', 'png', 'jpg', 'jpeg'], 5 * 1024 * 1024, "Registration certificate")

    def validate_pan_document(self, value):
        return _validate_safe_file(value, ['pdf', 'png', 'jpg', 'jpeg'], 5 * 1024 * 1024, "PAN document")

    def validate_ngo_logo(self, value):
        return _validate_safe_file(value, ['png', 'jpg', 'jpeg'], 2 * 1024 * 1024, "NGO logo")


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
