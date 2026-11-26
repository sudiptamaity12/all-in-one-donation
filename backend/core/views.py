# pyrefly: ignore [missing-import]
from rest_framework import generics, status
# pyrefly: ignore [missing-import]
from rest_framework.response import Response
# pyrefly: ignore [missing-import]
from rest_framework_simplejwt.tokens import RefreshToken
# pyrefly: ignore [missing-import]
from rest_framework_simplejwt.views import TokenObtainPairView
# pyrefly: ignore [missing-import]
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User
from .serializers import RegisterSerializer, UserSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = ()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

# pyrefly: ignore [missing-import]
from django.utils import timezone
# pyrefly: ignore [missing-import]
from django.http import FileResponse, Http404
# pyrefly: ignore [missing-import]
from rest_framework.permissions import IsAuthenticated
# pyrefly: ignore [missing-import]
from rest_framework.parsers import MultiPartParser, FormParser
# pyrefly: ignore [missing-import]
from django.shortcuts import get_object_or_404
# pyrefly: ignore [missing-import]
from django.core.mail import send_mail
# pyrefly: ignore [missing-import]
from rest_framework import filters
# pyrefly: ignore [missing-import]
from .models import NGOProfile, NGOVerificationLog
# pyrefly: ignore [missing-import]
from .serializers import NGOProfileSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['username'] = self.user.username
        data['is_ngo'] = self.user.is_ngo
        data['is_corporate'] = self.user.is_corporate
        
        # Determine explicit role for frontend
        if self.user.is_superuser or self.user.is_staff:
            data['role'] = 'admin'
        elif self.user.is_corporate:
            data['role'] = 'corporate'
        elif self.user.is_ngo:
            data['role'] = 'ngo'
        else:
            data['role'] = 'donor'

        if self.user.is_ngo:
            try:
                ngo_profile = getattr(self.user, 'ngo_profile', None)
                if ngo_profile:
                    data['ngo_status'] = ngo_profile.verification_status
                else:
                    data['ngo_status'] = 'NOT_SUBMITTED'
            except Exception:
                data['ngo_status'] = 'NOT_SUBMITTED'
        else:
            data['ngo_status'] = None
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class NGOStatusView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        if not request.user.is_ngo:
            return Response({"detail": "User is not registered as an NGO."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            profile = getattr(request.user, 'ngo_profile', None)
        except Exception:
            profile = None
            
        if not profile:
            return Response({"verification_status": "NOT_SUBMITTED"})
            
        serializer = NGOProfileSerializer(profile)
        return Response(serializer.data)


class NGOVerificationSubmitView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    serializer_class = NGOProfileSerializer

    def post(self, request, *args, **kwargs):
        if not request.user.is_ngo:
            return Response({"detail": "Only accounts registered as an NGO can submit verification."}, status=status.HTTP_400_BAD_REQUEST)

        # Check for existing profile and verification status
        try:
            profile = getattr(request.user, 'ngo_profile', None)
        except Exception:
            profile = None
            
        if profile:
            if profile.verification_status in ['PENDING', 'VERIFIED']:
                return Response(
                    {"detail": f"Verification status is {profile.verification_status}. Submissions cannot be overwritten at this stage."},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # We are creating a new profile or updating a rejected/suspended one
        serializer = self.get_serializer(profile, data=request.data, partial=bool(profile))
        serializer.is_valid(raise_exception=True)
        
        # Save profile
        new_profile = serializer.save(
            user=request.user,
            verification_status='PENDING',
            rejection_reason=None
        )
        
        try:
            send_mail(
                "NGO Verification Submitted",
                "Hello,\n\nYour NGO documents have been successfully submitted and are currently under review.\n\nRegards,\nDonation Platform Admin",
                'noreply@donationplatform.com',
                [request.user.email],
                fail_silently=True
            )
        except Exception:
            pass
        
        return Response(NGOProfileSerializer(new_profile).data, status=status.HTTP_200_OK if profile else status.HTTP_201_CREATED)


import mimetypes
import os
from django.conf import settings
from rest_framework_simplejwt.authentication import JWTAuthentication

class QueryParameterJWTAuthentication(JWTAuthentication):
    def get_header(self, request):
        header = super().get_header(request)
        if header is None:
            token = request.query_params.get('token')
            if token:
                return b"Bearer " + token.encode('utf-8')
        return header

class SecureDocumentDownloadView(generics.GenericAPIView):
    authentication_classes = [JWTAuthentication, QueryParameterJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request, profile_id, doc_field, *args, **kwargs):
        profile = get_object_or_404(NGOProfile, id=profile_id)
        
        # Security permission check: User must be owner or admin/staff
        if not (request.user.is_staff or request.user.is_superuser or request.user.id == profile.user_id):
            return Response({"detail": "Permission denied. You cannot view this document."}, status=status.HTTP_403_FORBIDDEN)
        
        # Get file field
        if not hasattr(profile, doc_field):
            raise Http404("Document field does not exist.")
            
        file_field = getattr(profile, doc_field)
        if not file_field:
            raise Http404("Document has not been uploaded.")
            
        content_type, _ = mimetypes.guess_type(file_field.name)
        if not content_type:
            content_type = 'application/octet-stream'

        response = FileResponse(file_field.open('rb'), content_type=content_type)
        response['Content-Disposition'] = f'inline; filename="{os.path.basename(file_field.name)}"'
        return response


class SecureProtectedMediaView(generics.GenericAPIView):
    """
    Authenticated proxy view for sensitive media files like payment proofs and sensitive documents.
    """
    authentication_classes = [JWTAuthentication, QueryParameterJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request, path, *args, **kwargs):
        from donations.models import Donation, MoneyDonation

        # Clean path to prevent path traversal
        clean_path = os.path.normpath(path).lstrip('\\/')
        if '..' in clean_path:
            raise Http404("Invalid path.")

        # Check permissions depending on category
        user = request.user
        is_admin = user.is_staff or user.is_superuser

        full_disk_path = os.path.join(settings.MEDIA_ROOT, clean_path)
        if not os.path.isfile(full_disk_path):
            raise Http404("File not found.")

        # Payment proofs authorization check
        if clean_path.startswith(('payment_proofs/', 'payment_proofs\\')):
            if not is_admin:
                filename_pattern = os.path.basename(clean_path)
                # Check if this user is the donor who uploaded the proof
                is_donor_proof = (
                    MoneyDonation.objects.filter(donor=user, payment_screenshot__icontains=filename_pattern).exists() or
                    Donation.objects.filter(donor=user, payment_proof_image__icontains=filename_pattern).exists()
                )
                if not is_donor_proof:
                    return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        # NGO documents authorization check
        elif clean_path.startswith(('ngo_documents/', 'ngo_documents\\')):
            # Logos are public, verification certificates are confidential
            if not clean_path.startswith(('ngo_documents/logos/', 'ngo_documents\\logos\\')):
                if not is_admin:
                    filename_pattern = os.path.basename(clean_path)
                    try:
                        ngo_prof = getattr(user, 'ngo_profile', None)
                        if not ngo_prof:
                            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
                        # Check whether this document belongs to this user's NGO profile
                        belongs_to_user = any(
                            getattr(ngo_prof, fld) and filename_pattern in str(getattr(ngo_prof, fld))
                            for fld in ['registration_certificate', 'pan_document', 'gst_certificate', 'certificate_80G', 'certificate_12A']
                        )
                        if not belongs_to_user:
                            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
                    except Exception:
                        return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        content_type, _ = mimetypes.guess_type(full_disk_path)
        if not content_type:
            content_type = 'application/octet-stream'

        response = FileResponse(open(full_disk_path, 'rb'), content_type=content_type)
        response['Content-Disposition'] = f'inline; filename="{os.path.basename(clean_path)}"'
        return response



class AdminNGOListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = NGOProfileSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['organization_name', 'user__organization_name', 'pan_number', 'authorized_person_name', 'phone']

    def get_queryset(self):
        if not (self.request.user.is_staff or self.request.user.is_superuser):
            raise Http404("Admin panel only.")
        
        qs = NGOProfile.objects.all().order_by('-submitted_at')
        status_param = self.request.query_params.get('status', None)
        if status_param:
            qs = qs.filter(verification_status=status_param)
        return qs


class AdminNGOVerifyView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = NGOProfileSerializer

    def patch(self, request, profile_id, *args, **kwargs):
        print("Incoming request body:", request.data)
        if not (request.user.is_staff or request.user.is_superuser):
            logger.warning('Unauthorized NGO verification update attempt', extra={'user_id': request.user.id})
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
            
        profile = get_object_or_404(NGOProfile, id=profile_id)
        new_status = request.data.get('status')
        rejection_reason = request.data.get('rejection_reason', None)
        
        print("Incoming status:", new_status)
        
        # Strict validation
        if new_status not in ['VERIFIED', 'REJECTED', 'SUSPENDED']:
            return Response({"detail": "Invalid status value."}, status=status.HTTP_400_BAD_REQUEST)
            
        if new_status == 'REJECTED' and not rejection_reason:
            return Response({"detail": "A rejection reason is required to reject an NGO profile."}, status=status.HTTP_400_BAD_REQUEST)
            
        old_status = profile.verification_status
        print("Old database status:", old_status)
        print("Saving status:", new_status)
        
        # Explicit, independent assignment
        profile.verification_status = new_status
        
        if new_status == 'REJECTED':
            profile.rejection_reason = rejection_reason
        else:
            profile.rejection_reason = None
            
        profile.verified_by = request.user
        profile.verified_at = timezone.now()
        profile.save()
        
        print("Saved status:", profile.verification_status)
        
        # Log the change
        NGOVerificationLog.objects.create(
            profile=profile,
            old_status=old_status,
            new_status=new_status,
            actor=request.user,
            notes=rejection_reason if new_status == 'REJECTED' else None
        )
        
        # Send Email Notification
        subject = f"NGO Verification Status: {profile.verification_status}"
        message = f"Hello,\n\nYour NGO Verification status has been updated to {profile.verification_status}.\n"
        if profile.verification_status == 'REJECTED':
            message += f"Reason: {rejection_reason}\n"
        message += "\nRegards,\nDonation Platform Admin"
        
        try:
            target_email = profile.email if profile.email else profile.user.email
            send_mail(subject, message, 'noreply@donationplatform.com', [target_email], fail_silently=True)
        except Exception as e:
            print("Failed to send email:", e)
        
        return Response(NGOProfileSerializer(profile).data, status=status.HTTP_200_OK)


import logging
import secrets
import hashlib
import uuid
from datetime import timedelta
from django.utils import timezone
from rest_framework.views import APIView
from django.core.mail import send_mail
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.contrib.auth.hashers import check_password

from .models import PasswordResetOTP, PasswordHistory, PasswordResetLog
from .serializers import ForgotPasswordSerializer, VerifyOTPSerializer, ResetPasswordSerializer

logger = logging.getLogger(__name__)


def get_client_ip(request):
    # Only trust X-Forwarded-For if explicitly configured via USE_X_FORWARDED_FOR in settings/env
    use_forwarded = getattr(settings, 'USE_X_FORWARDED_FOR', False)
    if use_forwarded:
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', '')

class ForgotPasswordView(APIView):
    permission_classes = ()

    def post(self, request, *args, **kwargs):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].lower()

        ip_address = get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')

        # Check rate limit (max 3 requests per hour)
        one_hour_ago = timezone.now() - timedelta(hours=1)
        recent_requests = PasswordResetOTP.objects.filter(
            user__email__iexact=email,
            created_at__gte=one_hour_ago
        ).count()

        if recent_requests >= 3:
            logger.warning('Password reset rate limit exceeded', extra={'email': email, 'ip': ip_address})
            PasswordResetLog.objects.create(
                email=email,
                ip_address=ip_address,
                user_agent=user_agent,
                status='FAILED',
                failure_reason='Rate limit exceeded (3/hour)'
            )
            return Response(
                {"detail": "Too many requests. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        user = User.objects.filter(email__iexact=email).first()
        
        if user:
            # Check if locked
            latest_otp = PasswordResetOTP.objects.filter(user=user).order_by('-created_at').first()
            if latest_otp and latest_otp.locked_until and latest_otp.locked_until > timezone.now():
                PasswordResetLog.objects.create(
                    user=user,
                    email=email,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    status='FAILED',
                    failure_reason='Account locked due to too many failed OTP attempts.'
                )
                return Response(
                    {"detail": f"OTP verification locked. Try again after {latest_otp.locked_until.strftime('%H:%M:%S')} UTC"},
                    status=status.HTTP_403_FORBIDDEN
                )

            # Generate OTP
            otp = str(secrets.randbelow(1000000)).zfill(6)
            otp_hash = hashlib.sha256(otp.encode()).hexdigest()

            # Delete all older OTPs for this user to ensure only one active OTP exists
            PasswordResetOTP.objects.filter(user=user).delete()
            
            PasswordResetOTP.objects.create(
                user=user,
                otp_hash=otp_hash,
                expires_at=timezone.now() + timedelta(minutes=10)
            )

            # HTML Email
            html_message = f"""
            <html>
                <head></head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h2 style="color: #0d9488; margin: 0;">Donation Platform</h2>
                    </div>
                    <p>Hello {user.username},</p>
                    <p>We received a request to reset your password. Here is your One-Time Password (OTP):</p>
                    <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #0f766e;">{otp}</span>
                    </div>
                    <p style="color: #ef4444; font-weight: bold;">This OTP expires in 10 minutes.</p>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
                    <p style="font-size: 14px; color: #6b7280;">Security Notice: If you did not request a password reset, please ignore this email or contact support immediately.</p>
                    <p style="font-size: 14px; color: #6b7280;">Need help? Contact us at support@donationplatform.com</p>
                </body>
            </html>
            """
            
            try:
                send_mail(
                    subject="Donation Platform Password Reset OTP",
                    message=f"Your OTP is {otp}. It expires in 10 minutes.",
                    from_email="noreply@donationplatform.com",
                    recipient_list=[user.email],
                    html_message=html_message,
                    fail_silently=False
                )
            except Exception as e:
                print(f"Error sending email: {e}")

            PasswordResetLog.objects.create(
                user=user,
                email=email,
                ip_address=ip_address,
                user_agent=user_agent,
                status='SUCCESS',
                failure_reason='OTP Sent'
            )

        # Always return generic success
        return Response(
            {"detail": "If this email exists, an OTP has been sent."},
            status=status.HTTP_200_OK
        )


class ResendOTPView(APIView):
    permission_classes = ()

    def post(self, request, *args, **kwargs):
        # We can reuse the exact same logic as ForgotPasswordView
        view = ForgotPasswordView()
        return view.post(request, *args, **kwargs)


class VerifyOTPView(APIView):
    permission_classes = ()

    def post(self, request, *args, **kwargs):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].lower()
        otp = serializer.validated_data['otp']

        ip_address = get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response({"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST)

        # Get latest OTP
        otp_record = PasswordResetOTP.objects.filter(user=user).order_by('-created_at').first()
        if not otp_record:
            return Response({"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST)

        if otp_record.locked_until and otp_record.locked_until > timezone.now():
            return Response(
                {"detail": f"OTP verification locked. Try again after {otp_record.locked_until.strftime('%H:%M:%S')} UTC"},
                status=status.HTTP_403_FORBIDDEN
            )

        if otp_record.expires_at < timezone.now():
            return Response({"detail": "OTP has expired. Please request a new one."}, status=status.HTTP_400_BAD_REQUEST)

        if otp_record.verified:
            return Response({"detail": "OTP already verified. Please request a new one."}, status=status.HTTP_400_BAD_REQUEST)

        otp_hash = hashlib.sha256(otp.encode()).hexdigest()

        if otp_record.otp_hash != otp_hash:
            otp_record.attempts += 1
            if otp_record.attempts >= 5:
                otp_record.locked_until = timezone.now() + timedelta(minutes=30)
                PasswordResetLog.objects.create(
                    user=user,
                    email=email,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    status='FAILED',
                    failure_reason='OTP locked out after 5 attempts'
                )
            otp_record.save()
            
            return Response({"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST)

        # Success
        otp_record.verified = True
        verification_token = str(uuid.uuid4())
        otp_record.verification_token = verification_token
        # Reset token expires in 15 minutes
        otp_record.expires_at = timezone.now() + timedelta(minutes=15)
        otp_record.save()

        PasswordResetLog.objects.create(
            user=user,
            email=email,
            ip_address=ip_address,
            user_agent=user_agent,
            status='SUCCESS',
            failure_reason='OTP Verified'
        )

        return Response({
            "verification_token": verification_token,
            "detail": "OTP verified successfully."
        }, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = ()

    def post(self, request, *args, **kwargs):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data['verification_token']
        new_password = serializer.validated_data['new_password']

        ip_address = get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')

        otp_record = PasswordResetOTP.objects.filter(verification_token=token, verified=True).first()
        
        if not otp_record or otp_record.expires_at < timezone.now():
            return Response({"detail": "Invalid or expired verification token."}, status=status.HTTP_400_BAD_REQUEST)

        user = otp_record.user

        # Password rules
        import re
        if len(new_password) < 8:
            return Response({"detail": "Password must be at least 8 characters long."}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[A-Z]', new_password):
            return Response({"detail": "Password must contain at least one uppercase letter."}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[a-z]', new_password):
            return Response({"detail": "Password must contain at least one lowercase letter."}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'\d', new_password):
            return Response({"detail": "Password must contain at least one number."}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', new_password):
            return Response({"detail": "Password must contain at least one special character."}, status=status.HTTP_400_BAD_REQUEST)

        # Check password history (last 3 passwords)
        history = PasswordHistory.objects.filter(user=user).order_by('-created_at')[:3]
        for past_pwd in history:
            if check_password(new_password, past_pwd.password_hash):
                return Response({"detail": "You cannot reuse any of your previous 3 passwords."}, status=status.HTTP_400_BAD_REQUEST)

        # Update password
        user.set_password(new_password)
        user.save()

        # Save to history
        PasswordHistory.objects.create(
            user=user,
            password_hash=user.password
        )
        
        # Keep only the last 3 histories
        history_ids = PasswordHistory.objects.filter(user=user).order_by('-created_at')[:3].values_list('id', flat=True)
        PasswordHistory.objects.filter(user=user).exclude(id__in=list(history_ids)).delete()

        # Delete the OTP record (or invalidate it)
        otp_record.delete()

        # Blacklist all outstanding JWT tokens for this user
        tokens = OutstandingToken.objects.filter(user=user)
        for t in tokens:
            BlacklistedToken.objects.get_or_create(token=t)

        PasswordResetLog.objects.create(
            user=user,
            email=user.email,
            ip_address=ip_address,
            user_agent=user_agent,
            status='SUCCESS',
            failure_reason='Password Changed Successfully'
        )

        return Response({"detail": "Password has been reset successfully. All existing sessions have been logged out."}, status=status.HTTP_200_OK)

