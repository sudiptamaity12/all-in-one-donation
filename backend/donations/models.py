# pyrefly: ignore [missing-import]
from django.db import models
import uuid
# pyrefly: ignore [missing-import]
from django.conf import settings

class Campaign(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    goal_amount = models.DecimalField(max_digits=10, decimal_places=2)
    raised_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    image_url = models.URLField(max_length=500, blank=True, null=True)
    ngo = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='campaigns', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

CATEGORY_CHOICES = (
    ('FOOD', 'Food'),
    ('ANIMAL_FOOD', 'Animal Food'),
    ('MEDICINE', 'Medicine'),
    ('CLOTHES', 'Clothes'),
    ('MONEY', 'Money'),
    ('BLOOD', 'Blood'),
    ('EDUCATION', 'Education'),
)

STATUS_CHOICES = (
    ('AVAILABLE', 'Available'),
    ('CLAIMED', 'Claimed'),
    ('COMPLETED', 'Completed'),
)

PICKUP_STATUS_CHOICES = (
    ('NOT_REQUIRED', 'Not Required'),
    ('PENDING', 'Pending'),
    ('SCHEDULED', 'Scheduled'),
    ('COMPLETED', 'Completed'),
    ('CANCELLED', 'Cancelled'),
)

class Donation(models.Model):
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    food_type = models.CharField(max_length=50, blank=True, null=True)
    title = models.CharField(max_length=255)
    description = models.TextField()
    quantity = models.CharField(max_length=100, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    
    preparation_time = models.DateTimeField(blank=True, null=True)
    expiry_time = models.DateTimeField(blank=True, null=True)
    batch_number = models.CharField(max_length=100, blank=True, null=True)
    
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    size = models.CharField(max_length=10, blank=True, null=True)
    
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='donations', on_delete=models.CASCADE)
    donor_name = models.CharField(max_length=255, blank=True, null=True)
    donor_address = models.TextField(blank=True, null=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='AVAILABLE', db_index=True)
    
    payment_proof_info = models.TextField(blank=True, null=True)
    payment_proof_image = models.ImageField(upload_to='payment_proofs/', blank=True, null=True)
    bank_details = models.TextField(blank=True, null=True)
    
    reference_id = models.CharField(max_length=50, unique=True, blank=True, null=True)
    pickup_method = models.CharField(max_length=50, blank=True, null=True)
    pickup_date = models.DateField(blank=True, null=True)
    pickup_start_time = models.TimeField(blank=True, null=True)
    pickup_end_time = models.TimeField(blank=True, null=True)
    pickup_status = models.CharField(max_length=20, choices=PICKUP_STATUS_CHOICES, default='NOT_REQUIRED', db_index=True)
    pickup_instructions = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.reference_id:
            import uuid
            from django.utils import timezone
            self.reference_id = f"GH-{timezone.now().year}-{uuid.uuid4().hex[:6].upper()}"
        super(Donation, self).save(*args, **kwargs)

    def __str__(self):
        return self.title

class Claim(models.Model):
    donation = models.ForeignKey(Donation, related_name='claims', on_delete=models.CASCADE)
    ngo = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='claims', on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='PENDING', db_index=True) # PENDING, APPROVED, REJECTED
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Claim by {self.ngo.username} on {self.donation.title}"

class PaymentConfig(models.Model):
    upi_id = models.CharField(max_length=100, default='7872884308@nves')
    account_holder_name = models.CharField(max_length=255, default='SUDIPTA MAITI')
    qr_code_image = models.ImageField(upload_to='payment_configs/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    bank_name = models.CharField(max_length=255, blank=True, null=True)
    payment_instructions = models.TextField(blank=True, null=True)
    enable_donations = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        if self.is_active:
            PaymentConfig.objects.filter(is_active=True).update(is_active=False)
        super(PaymentConfig, self).save(*args, **kwargs)

    def __str__(self):
        return f"Payment Config - {self.upi_id}"

PAYMENT_STATUS_CHOICES = (
    ('PENDING', 'Pending'),
    ('VERIFIED', 'Verified'),
    ('REJECTED', 'Rejected'),
    ('FAILED', 'Failed'),
    ('REFUNDED', 'Refunded'),
    ('CANCELLED', 'Cancelled'),
)

class MoneyDonation(models.Model):
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='money_donations', on_delete=models.SET_NULL, null=True, blank=True)
    donor_name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    
    payment_method = models.CharField(max_length=50, default='UPI_QR')
    payment_provider = models.CharField(max_length=50, default='MANUAL')
    payment_reference = models.CharField(max_length=100, blank=True, null=True)
    reference_id = models.CharField(max_length=50, unique=True, blank=True, null=True)
    transaction_id = models.CharField(max_length=100, unique=True, blank=True, null=True)
    upi_transaction_id = models.CharField(max_length=100, blank=True, null=True)
    payment_screenshot = models.ImageField(upload_to='payment_proofs/', blank=True, null=True)
    
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='PENDING')
    verification_notes = models.TextField(blank=True, null=True)
    note = models.TextField(blank=True, null=True)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='verified_donations', on_delete=models.SET_NULL, null=True, blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['payment_status']),
            models.Index(fields=['created_at']),
            models.Index(fields=['amount']),
            models.Index(fields=['transaction_id']),
        ]

    def save(self, *args, **kwargs):
        if not self.reference_id:
            self.reference_id = f"MDN-{uuid.uuid4().hex[:8].upper()}"
        super(MoneyDonation, self).save(*args, **kwargs)

    def __str__(self):
        return f"${self.amount} by {self.donor_name}"

class DonationLog(models.Model):
    money_donation = models.ForeignKey(MoneyDonation, related_name='logs', on_delete=models.CASCADE)
    status_changed_to = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class AdminRemarks(models.Model):
    money_donation = models.OneToOneField(MoneyDonation, related_name='admin_remarks_log', on_delete=models.CASCADE)
    internal_notes = models.TextField(blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)

# --- BLOOD DONATION MODELS ---

BLOOD_GROUP_CHOICES = (
    ('A+', 'A+'),
    ('A-', 'A-'),
    ('B+', 'B+'),
    ('B-', 'B-'),
    ('AB+', 'AB+'),
    ('AB-', 'AB-'),
    ('O+', 'O+'),
    ('O-', 'O-'),
)

URGENCY_CHOICES = (
    ('NORMAL', 'Normal'),
    ('URGENT', 'Urgent'),
    ('EMERGENCY', 'Emergency'),
)

VERIFICATION_STATUS_CHOICES = (
    ('PENDING', 'Pending'),
    ('VERIFIED', 'Verified'),
    ('REJECTED', 'Rejected'),
)

BLOOD_REQUEST_STATUS_CHOICES = (
    ('OPEN', 'Open'),
    ('PARTIALLY_FULFILLED', 'Partially Fulfilled'),
    ('FULFILLED', 'Fulfilled'),
    ('EXPIRED', 'Expired'),
    ('CANCELLED', 'Cancelled'),
)

BLOOD_RESPONSE_STATUS_CHOICES = (
    ('PENDING', 'Pending'),
    ('ACCEPTED', 'Accepted'),
    ('DECLINED', 'Declined'),
    ('CONTACTED', 'Contacted'),
    ('APPOINTMENT_SCHEDULED', 'Appointment Scheduled'),
    ('COMPLETED', 'Completed'),
    ('CANCELLED', 'Cancelled'),
    ('NO_SHOW', 'No Show'),
)

class BloodDonorProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blood_profile')
    blood_group = models.CharField(max_length=5, choices=BLOOD_GROUP_CHOICES)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, null=True, blank=True)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=100)
    last_donation_date = models.DateField(null=True, blank=True)
    availability_status = models.CharField(max_length=50, default='AVAILABLE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.blood_group}"

class BloodRequest(models.Model):
    ngo = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blood_requests')
    blood_group = models.CharField(max_length=5, choices=BLOOD_GROUP_CHOICES)
    required_units = models.PositiveIntegerField()
    hospital_name = models.CharField(max_length=255)
    hospital_address = models.TextField()
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=100)
    required_by = models.DateTimeField()
    urgency = models.CharField(max_length=20, choices=URGENCY_CHOICES, default='NORMAL')
    description = models.TextField(blank=True, null=True)
    contact_method = models.CharField(max_length=255, blank=True, null=True)
    
    verification_status = models.CharField(max_length=20, choices=VERIFICATION_STATUS_CHOICES, default='PENDING')
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='verified_blood_requests')
    verified_at = models.DateTimeField(null=True, blank=True)
    verification_remarks = models.TextField(null=True, blank=True)
    
    status = models.CharField(max_length=30, choices=BLOOD_REQUEST_STATUS_CHOICES, default='OPEN')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Request for {self.required_units} units of {self.blood_group} by {self.ngo.username}"

class BloodDonationResponse(models.Model):
    blood_request = models.ForeignKey(BloodRequest, on_delete=models.CASCADE, related_name='responses')
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blood_responses')
    status = models.CharField(max_length=30, choices=BLOOD_RESPONSE_STATUS_CHOICES, default='PENDING')
    responded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    remarks = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ('blood_request', 'donor')

    def __str__(self):
        return f"Response by {self.donor.username} to Request {self.blood_request.id}"

class BloodDonationAppointment(models.Model):
    response = models.OneToOneField(BloodDonationResponse, on_delete=models.CASCADE, related_name='appointment')
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    donation_centre = models.CharField(max_length=255)
    status = models.CharField(max_length=30, choices=BLOOD_RESPONSE_STATUS_CHOICES, default='PENDING')
    confirmed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Appointment for {self.response.donor.username} on {self.appointment_date}"

class ItemDonationLog(models.Model):
    donation = models.ForeignKey(Donation, related_name='logs', on_delete=models.CASCADE)
    action = models.CharField(max_length=255)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    description = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.action} on {self.donation.reference_id} by {self.actor}"

class Conversation(models.Model):
    donation = models.OneToOneField(Donation, related_name='conversation', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Conversation for Donation {self.donation.reference_id}"

class Message(models.Model):
    conversation = models.ForeignKey(Conversation, related_name='messages', on_delete=models.CASCADE)
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='sent_messages', on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Message by {self.sender} on {self.created_at}"

class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='notifications', on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=50, blank=True, null=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    related_donation = models.ForeignKey(Donation, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.user}: {self.title}"
