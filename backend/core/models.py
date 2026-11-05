from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    is_ngo = models.BooleanField(default=False)

    is_corporate = models.BooleanField(default=False)

    organization_name = models.CharField(max_length=255, blank=True, null=True)
    registration_number = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return self.username


class NGOProfile(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('VERIFIED', 'Verified'),
        ('REJECTED', 'Rejected'),
        ('SUSPENDED', 'Suspended'),
    ]
    NGO_TYPE_CHOICES = [
        ('TRUST', 'Trust'),
        ('SOCIETY', 'Society'),
        ('SECTION_8', 'Section 8 Company'),
        ('OTHER', 'Other')
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='ngo_profile')
    organization_name = models.CharField(max_length=255, null=True, blank=True)
    registration_number = models.CharField(max_length=255, unique=True, null=True, blank=True)
    registration_type = models.CharField(max_length=50, choices=NGO_TYPE_CHOICES, null=True, blank=True)
    pan_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
    gst_number = models.CharField(max_length=50, null=True, blank=True)
    ngo_logo = models.FileField(upload_to='ngo_documents/logos/', null=True, blank=True)
    
    official_website = models.CharField(max_length=500, blank=True, null=True)
    email = models.EmailField(max_length=255, null=True, blank=True)
    phone = models.CharField(max_length=50, null=True, blank=True)
    
    address = models.TextField(null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    state = models.CharField(max_length=100, null=True, blank=True)
    pin_code = models.CharField(max_length=20, null=True, blank=True)
    
    description = models.TextField(null=True, blank=True)
    
    authorized_person_name = models.CharField(max_length=255, null=True, blank=True)
    authorized_person_designation = models.CharField(max_length=100, null=True, blank=True)
    
    # Document attachments
    registration_certificate = models.FileField(upload_to='ngo_documents/certificates/', null=True, blank=True)
    pan_document = models.FileField(upload_to='ngo_documents/pan_cards/', null=True, blank=True)
    gst_certificate = models.FileField(upload_to='ngo_documents/gst_docs/', blank=True, null=True)
    certificate_80G = models.FileField(upload_to='ngo_documents/eighty_g_docs/', blank=True, null=True)
    certificate_12A = models.FileField(upload_to='ngo_documents/twelve_a_docs/', blank=True, null=True)
    
    # Status and admin log
    verification_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING', db_index=True)
    rejection_reason = models.TextField(blank=True, null=True)
    verified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_profiles')
    verified_at = models.DateTimeField(null=True, blank=True)
    
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.organization_name or self.user.organization_name or self.user.username} - {self.verification_status}"


class NGOVerificationLog(models.Model):
    profile = models.ForeignKey(NGOProfile, on_delete=models.CASCADE, related_name='verification_logs')
    old_status = models.CharField(max_length=20, null=True, blank=True)
    new_status = models.CharField(max_length=20)
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp}] {self.profile.user.username} changed to {self.new_status}"


class PasswordResetOTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='password_reset_otps')
    otp_hash = models.CharField(max_length=64) # SHA256 is 64 hex chars
    verification_token = models.CharField(max_length=128, unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    attempts = models.IntegerField(default=0)
    verified = models.BooleanField(default=False)
    locked_until = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"OTP for {self.user.email} (Verified: {self.verified})"


class PasswordHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='password_history')
    password_hash = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Password history for {self.user.username}"


class PasswordResetLog(models.Model):
    STATUS_CHOICES = [
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed')
    ]
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    email = models.EmailField(db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, db_index=True)
    failure_reason = models.TextField(null=True, blank=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.email} - {self.status} at {self.timestamp}"
