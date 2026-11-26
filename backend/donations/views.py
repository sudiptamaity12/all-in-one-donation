
# pyrefly: ignore [missing-import]
from rest_framework import viewsets, permissions, status
# pyrefly: ignore [missing-import]
from rest_framework.decorators import action
# pyrefly: ignore [missing-import]
from rest_framework.response import Response
# pyrefly: ignore [missing-import]
from .models import Campaign, Donation, Claim, PaymentConfig, MoneyDonation
# pyrefly: ignore [missing-import]
from .serializers import CampaignSerializer, DonationSerializer, ClaimSerializer, PaymentConfigSerializer, MoneyDonationSerializer
# pyrefly: ignore [missing-import]
from django.utils import timezone
# pyrefly: ignore [missing-import]
from core.permissions import IsVerifiedNGO, IsOwnerOrAdminOrReadOnly
from django.core.mail import send_mail
from django.conf import settings
from .models import DonationLog, AdminRemarks, ItemDonationLog, Conversation, Message, Notification
from .serializers import DonationLogSerializer, AdminRemarksSerializer, ItemDonationLogSerializer, ConversationSerializer, MessageSerializer, NotificationSerializer

def send_donation_email(donation, status):
    if not donation.email:
        return
    subject = f"Your GiveHope Donation is {status}"
    message = f"Hello {donation.donor_name},\n\nYour financial donation of ₹{donation.amount} (Ref: {donation.reference_id}) has been marked as {status}."
    if status == 'REJECTED' and donation.verification_notes:
        message += f"\n\nReason: {donation.verification_notes}"
    message += "\n\nThank you for your support!\nGiveHope Team"
    try:
        send_mail(subject, message, getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@givehope.com'), [donation.email], fail_silently=True)
    except Exception as e:
        print(f"Failed to send email: {e}")

class CampaignViewSet(viewsets.ModelViewSet):
    # pyrefly: ignore [missing-import]
    queryset = Campaign.objects.select_related('ngo').all()
    serializer_class = CampaignSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsOwnerOrAdminOrReadOnly()]
        return [IsVerifiedNGO()]

    def perform_create(self, serializer):
        serializer.save(ngo=self.request.user)

class DonationViewSet(viewsets.ModelViewSet):
    # pyrefly: ignore [missing-import]
    queryset = Donation.objects.select_related('donor').all()
    serializer_class = DonationSerializer

    def get_permissions(self):
        # pyrefly: ignore [missing-import]
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsOwnerOrAdminOrReadOnly()]
        # pyrefly: ignore [missing-import]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        # pyrefly: ignore [missing-import]
        queryset = Donation.objects.select_related('donor').all()
        # pyrefly: ignore [missing-import]
        category = self.request.query_params.get('category')
        user_param = self.request.query_params.get('user')
        
        # pyrefly: ignore [missing-import]
        if category:
            queryset = queryset.filter(category=category)
        # pyrefly: ignore [missing-import]
        if user_param == 'me' and self.request.user.is_authenticated:
            queryset = queryset.filter(donor=self.request.user)
            
        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        donation = serializer.save(donor=self.request.user)
        ItemDonationLog.objects.create(
            donation=donation,
            action="Donation Created",
            actor=self.request.user
        )

    @action(detail=True, methods=['get'])
    def logs(self, request, pk=None):
        donation = self.get_object()
        user = request.user
        
        has_permission = False
        if user.is_staff or user.is_superuser:
            has_permission = True
        elif donation.donor == user:
            has_permission = True
        elif getattr(user, 'is_ngo', False) and Claim.objects.filter(donation=donation, ngo=user, status='APPROVED').exists():
            has_permission = True
            
        if not has_permission:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Not authorized to view logs for this donation.")
            
        logs = ItemDonationLog.objects.filter(donation=donation).order_by('-timestamp')
        
        page = self.paginate_queryset(logs)
        if page is not None:
            serializer = ItemDonationLogSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
            
        serializer = ItemDonationLogSerializer(logs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[IsVerifiedNGO])
    def claim(self, request, pk=None):
        donation = self.get_object()
        
        if donation.status != 'AVAILABLE':
            return Response({"detail": "Donation is no longer available."}, status=status.HTTP_400_BAD_REQUEST)
            
        claim, created = Claim.objects.get_or_create(
            donation=donation,
            ngo=request.user,
            defaults={'status': 'APPROVED'} # Auto-approve for simplicity
        )
        
        if created:
            donation.status = 'CLAIMED'
            donation.pickup_status = 'PENDING'
            donation.save()
            
            ItemDonationLog.objects.create(
                donation=donation,
                action="Donation Claimed by NGO",
                actor=request.user
            )
            Notification.objects.create(
                user=donation.donor,
                title="Donation Claimed",
                message=f"Your donation '{donation.title}' has been claimed by {request.user.ngo_profile.organization_name or request.user.username}.",
                notification_type="DONATION_CLAIMED",
                related_donation=donation
            )
            return Response({"detail": "Successfully claimed."}, status=status.HTTP_201_CREATED)
        return Response({"detail": "You have already claimed this."}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], permission_classes=[IsVerifiedNGO])
    def claims(self, request):
            
        claims = Claim.objects.select_related('donation', 'ngo').filter(ngo=request.user).order_by('-created_at')
        page = self.paginate_queryset(claims)
        if page is not None:
            serializer = ClaimSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
            
        serializer = ClaimSerializer(claims, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def complete(self, request, pk=None):
        donation = self.get_object()
        
        # Allow either the donor or the claiming NGO to mark it as completed
        is_ngo_claimant = Claim.objects.filter(donation=donation, ngo=request.user).exists()
        is_donor = donation.donor == request.user
        
        if not (is_ngo_claimant or is_donor):
            return Response({"detail": "You do not have permission to complete this donation."}, status=status.HTTP_403_FORBIDDEN)
            
        if donation.status != 'CLAIMED':
            return Response({"detail": "Only claimed donations can be marked as completed."}, status=status.HTTP_400_BAD_REQUEST)
            
        donation.status = 'COMPLETED'
        donation.pickup_status = 'COMPLETED'
        donation.save()
        
        # Also mark the Claim status as completed/fulfilled
        Claim.objects.filter(donation=donation, ngo=request.user).update(status='COMPLETED')
        
        ItemDonationLog.objects.create(
            donation=donation,
            action="Donation Completed",
            actor=request.user
        )
        claim_obj = Claim.objects.filter(donation=donation).first()
        notify_target = donation.donor if request.user != donation.donor else (claim_obj.ngo if claim_obj else None)
        if notify_target:
            Notification.objects.create(
                user=notify_target,
                title="Donation Completed",
                message=f"Donation '{donation.title}' is now marked as completed.",
                notification_type="DONATION_COMPLETED",
                related_donation=donation
            )
        
        return Response({"detail": "Successfully completed donation."})

    @action(detail=True, methods=['post'], permission_classes=[IsVerifiedNGO])
    def schedule_pickup(self, request, pk=None):
        donation = self.get_object()
        
        if not Claim.objects.filter(donation=donation, ngo_id=request.user.id, status='APPROVED').exists():
            return Response({"detail": "Not authorized to schedule pickup for this donation."}, status=status.HTTP_403_FORBIDDEN)
            
        pickup_date_raw = request.data.get('pickup_date')
        pickup_start_time = request.data.get('pickup_start_time')
        pickup_end_time = request.data.get('pickup_end_time')
        pickup_method = request.data.get('pickup_method', 'NGO_PICKUP')
        pickup_instructions = request.data.get('pickup_instructions')
        
        if not pickup_date_raw:
            return Response({"detail": "pickup_date is required."}, status=status.HTTP_400_BAD_REQUEST)
            
        # The frontend sends a datetime-local string (e.g. "2026-10-01T14:30")
        if 'T' in pickup_date_raw:
            parts = pickup_date_raw.split('T')
            pickup_date = parts[0]
            if not pickup_start_time and len(parts) > 1:
                pickup_start_time = parts[1]
        else:
            pickup_date = pickup_date_raw
            
        from django.utils.dateparse import parse_date, parse_time
        
        if not parse_date(pickup_date):
            return Response({"detail": "Invalid date format for pickup_date. Expected YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)
            
        if pickup_start_time and not parse_time(pickup_start_time):
            if len(pickup_start_time.split(':')) == 2 and parse_time(pickup_start_time + ":00"):
                pickup_start_time = pickup_start_time + ":00"
            else:
                return Response({"detail": "Invalid time format for pickup_start_time."}, status=status.HTTP_400_BAD_REQUEST)
                
        if pickup_end_time and not parse_time(pickup_end_time):
            if len(pickup_end_time.split(':')) == 2 and parse_time(pickup_end_time + ":00"):
                pickup_end_time = pickup_end_time + ":00"
            else:
                return Response({"detail": "Invalid time format for pickup_end_time."}, status=status.HTTP_400_BAD_REQUEST)
            
        donation.pickup_date = pickup_date
        donation.pickup_start_time = pickup_start_time
        donation.pickup_end_time = pickup_end_time
        donation.pickup_method = pickup_method
        donation.pickup_status = 'SCHEDULED'
        
        if pickup_instructions is not None:
            donation.pickup_instructions = pickup_instructions
            
        donation.save()
        
        ItemDonationLog.objects.create(
            donation=donation,
            action=f"Pickup Scheduled for {pickup_date}",
            actor=request.user
        )
        Notification.objects.create(
            user=donation.donor,
            title="Pickup Scheduled",
            message=f"Pickup for '{donation.title}' scheduled on {pickup_date}.",
            notification_type="PICKUP_SCHEDULED",
            related_donation=donation
        )
        
        return Response({"detail": "Pickup scheduled successfully."})

    @action(detail=True, methods=['patch'], permission_classes=[IsVerifiedNGO])
    def update_pickup_status(self, request, pk=None):
        donation = self.get_object()
        if not Claim.objects.filter(donation=donation, ngo=request.user, status='APPROVED').exists():
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
            
        new_status = request.data.get('pickup_status')
        valid_statuses = dict(Donation._meta.get_field('pickup_status').choices).keys()
        
        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
            
        donation.pickup_status = new_status
        donation.save()
        
        ItemDonationLog.objects.create(
            donation=donation,
            action=f"Pickup Status changed to {new_status}",
            actor=request.user
        )
        Notification.objects.create(
            user=donation.donor,
            title=f"Pickup {new_status}",
            message=f"Pickup status for '{donation.title}' is now {new_status}.",
            notification_type="PICKUP_UPDATE",
            related_donation=donation
        )
        
        return Response({"detail": "Pickup status updated."})

class PaymentConfigViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PaymentConfig.objects.filter(is_active=True)
    serializer_class = PaymentConfigSerializer
    permission_classes = [permissions.AllowAny]

class MoneyDonationViewSet(viewsets.ModelViewSet):
    queryset = MoneyDonation.objects.select_related('donor', 'verified_by').all().order_by('-created_at')
    serializer_class = MoneyDonationSerializer

    def get_permissions(self):
        if self.action in ['create']:
            return [permissions.AllowAny()]
        if self.action in ['verify', 'reject']:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        
        if user.is_staff or user.is_superuser:
            status_param = self.request.query_params.get('status')
            if status_param:
                queryset = queryset.filter(payment_status=status_param)
            return queryset
            
        if user.is_authenticated:
            return queryset.filter(donor=user)
        return queryset.none()

    def perform_create(self, serializer):
        donation = serializer.save(donor=self.request.user if self.request.user.is_authenticated else None)
        send_donation_email(donation, 'PENDING')

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAdminUser])
    def verify(self, request, pk=None):
        donation = self.get_object()
        donation.payment_status = 'VERIFIED'
        donation.verified_by = request.user
        donation.verified_at = timezone.now()
        donation.save()
        
        DonationLog.objects.create(money_donation=donation, status_changed_to='VERIFIED', changed_by=request.user)
        send_donation_email(donation, 'VERIFIED')
        
        return Response({'status': 'Donation verified successfully'})

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAdminUser])
    def reject(self, request, pk=None):
        donation = self.get_object()
        notes = request.data.get('verification_notes', '')
        donation.payment_status = 'REJECTED'
        donation.verification_notes = notes
        donation.verified_by = request.user
        donation.verified_at = timezone.now()
        donation.save()
        
        DonationLog.objects.create(money_donation=donation, status_changed_to='REJECTED', changed_by=request.user, remarks=notes)
        send_donation_email(donation, 'REJECTED')
        
        return Response({'status': 'Donation rejected successfully'})

class AdminMoneyDonationViewSet(viewsets.ModelViewSet):
    queryset = MoneyDonation.objects.select_related('donor', 'verified_by').all().order_by('-created_at')
    serializer_class = MoneyDonationSerializer
    permission_classes = [permissions.IsAdminUser]

class AdminPaymentConfigViewSet(viewsets.ModelViewSet):
    queryset = PaymentConfig.objects.all()
    serializer_class = PaymentConfigSerializer
    permission_classes = [permissions.IsAdminUser]

# --- BLOOD DONATION VIEWS ---
from .models import (
    BloodDonorProfile, BloodRequest, BloodDonationResponse, BloodDonationAppointment,
    BLOOD_RESPONSE_STATUS_CHOICES
)
from .serializers import (
    BloodDonorProfileSerializer, BloodRequestSerializer, 
    BloodDonationResponseSerializer, BloodDonationAppointmentSerializer
)
from .blood_matching import get_compatible_donor_blood_groups, get_compatible_recipient_blood_groups

class BloodDonorProfileViewSet(viewsets.ModelViewSet):
    serializer_class = BloodDonorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff or self.request.user.is_superuser:
            return BloodDonorProfile.objects.all()
        return BloodDonorProfile.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class BloodRequestViewSet(viewsets.ModelViewSet):
    serializer_class = BloodRequestSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsVerifiedNGO()]

    def get_queryset(self):
        user = self.request.user
        queryset = BloodRequest.objects.all().order_by('-created_at')

        if user.is_staff or user.is_superuser:
            return queryset
            
        if getattr(user, 'is_ngo', False):
            return queryset.filter(ngo=user)
            
        # For donors, only show VERIFIED requests
        queryset = queryset.filter(verification_status='VERIFIED')
        
        # Optionally filter by compatible blood group if profile exists
        if hasattr(user, 'blood_profile'):
            donor_group = user.blood_profile.blood_group
            compatible_groups = get_compatible_recipient_blood_groups(donor_group)
            if compatible_groups:
                queryset = queryset.filter(blood_group__in=compatible_groups)
                
        # Handle query params
        city = self.request.query_params.get('city')
        area = self.request.query_params.get('area')
        blood_group = self.request.query_params.get('blood_group')
        urgency = self.request.query_params.get('urgency')
        
        if city:
            queryset = queryset.filter(city__icontains=city)
        if area:
            queryset = queryset.filter(area__icontains=area)
        if blood_group:
            queryset = queryset.filter(blood_group=blood_group)
        if urgency:
            queryset = queryset.filter(urgency=urgency)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(ngo=self.request.user, verification_status='PENDING', status='OPEN')

class BloodDonationResponseViewSet(viewsets.ModelViewSet):
    serializer_class = BloodDonationResponseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        
        if user.is_staff or user.is_superuser:
            qs = BloodDonationResponse.objects.all().order_by('-responded_at')
        elif getattr(user, 'is_ngo', False):
            qs = BloodDonationResponse.objects.filter(blood_request__ngo=user).order_by('-responded_at')
        else:
            qs = BloodDonationResponse.objects.filter(donor=user).order_by('-responded_at')
            
        blood_request_id = self.request.query_params.get('blood_request')
        if blood_request_id:
            qs = qs.filter(blood_request_id=blood_request_id)
            
        return qs

    def perform_create(self, serializer):
        serializer.save(donor=self.request.user)
        
    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def update_status(self, request, pk=None):
        response = self.get_object()
        if response.blood_request.ngo != request.user and not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
            
        new_status = request.data.get('status')
        if new_status not in dict(BLOOD_RESPONSE_STATUS_CHOICES).keys():
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
            
        response.status = new_status
        response.save()
        return Response(self.get_serializer(response).data)

class BloodDonationAppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = BloodDonationAppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return BloodDonationAppointment.objects.all().order_by('-appointment_date')
        if getattr(user, 'is_ngo', False):
            return BloodDonationAppointment.objects.filter(response__blood_request__ngo=user).order_by('-appointment_date')
        return BloodDonationAppointment.objects.filter(response__donor=user).order_by('-appointment_date')

class AdminBloodRequestViewSet(viewsets.ModelViewSet):
    queryset = BloodRequest.objects.all().order_by('-created_at')
    serializer_class = BloodRequestSerializer
    permission_classes = [permissions.IsAdminUser]

    @action(detail=True, methods=['patch'])
    def verify(self, request, pk=None):
        blood_request = self.get_object()
        new_status = request.data.get('verification_status')
        remarks = request.data.get('verification_remarks', '')
        
        if new_status not in ['VERIFIED', 'REJECTED']:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
            
        blood_request.verification_status = new_status
        blood_request.verification_remarks = remarks
        blood_request.verified_by = request.user
        blood_request.verified_at = timezone.now()
        blood_request.save()
        
        # Notifications could be sent here
        return Response(self.get_serializer(blood_request).data)

class ItemDonationLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ItemDonationLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return ItemDonationLog.objects.all()
        # Return logs for donations donor made or NGO claimed
        if getattr(user, 'is_ngo', False):
            return ItemDonationLog.objects.filter(donation__claims__ngo=user, donation__claims__status='APPROVED')
        return ItemDonationLog.objects.filter(donation__donor=user)

class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            qs = Conversation.objects.all()
        elif getattr(user, 'is_ngo', False):
            qs = Conversation.objects.filter(donation__claims__ngo=user, donation__claims__status='APPROVED')
        else:
            qs = Conversation.objects.filter(donation__donor=user)
            
        donation_id = self.request.query_params.get('donation')
        if donation_id:
            qs = qs.filter(donation_id=donation_id)
            
        return qs

    def perform_create(self, serializer):
        donation = serializer.validated_data.get('donation')
        if donation.donor_id != self.request.user.id and not Claim.objects.filter(donation=donation, ngo_id=self.request.user.id, status='APPROVED').exists():
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Not authorized to start conversation for this donation.")
        serializer.save()

class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            qs = Message.objects.all()
        elif getattr(user, 'is_ngo', False):
            qs = Message.objects.filter(conversation__donation__claims__ngo=user, conversation__donation__claims__status='APPROVED')
        else:
            qs = Message.objects.filter(conversation__donation__donor=user)
            
        conversation_id = self.request.query_params.get('conversation')
        if conversation_id:
            qs = qs.filter(conversation_id=conversation_id)
            
        return qs

    def perform_create(self, serializer):
        conversation_id = self.request.data.get('conversation')
        try:
            conversation = Conversation.objects.get(id=conversation_id)
        except Conversation.DoesNotExist:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"conversation": "Invalid conversation ID."})
            
        user = self.request.user
        if conversation.donation.donor_id != user.id and not Claim.objects.filter(donation=conversation.donation, ngo_id=user.id, status='APPROVED').exists():
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Not authorized to send message in this conversation.")
        
        message = serializer.save(sender=user, conversation=conversation)
        
        # Notify the other party
        recipient = conversation.donation.donor if user != conversation.donation.donor else Claim.objects.filter(donation=conversation.donation, status='APPROVED').first().ngo
        if recipient:
            Notification.objects.create(
                user=recipient,
                title="New Message",
                message=f"New message from {user.username} regarding donation '{conversation.donation.title}'",
                notification_type="NEW_MESSAGE",
                related_donation=conversation.donation
            )

class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({"status": "Notification marked as read"})

    @action(detail=False, methods=['patch'])
    def mark_all_read(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"status": "All notifications marked as read"})
