from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework import filters
from .models import User, NGOProfile
from donations.models import Campaign, Donation
from .permissions import IsAdminUser
from .serializers import UserSerializer
from donations.serializers import CampaignSerializer, DonationSerializer

class AdminDashboardStatsView(generics.GenericAPIView):
    permission_classes = [IsAdminUser]

    def get(self, request, *args, **kwargs):
        from django.db.models import Sum
        
        total_users = User.objects.count()
        total_ngos = User.objects.filter(is_ngo=True).count()
        total_corporates = User.objects.filter(is_corporate=True).count()
        verified_ngos = NGOProfile.objects.filter(verification_status='VERIFIED').count()
        pending_ngos = NGOProfile.objects.filter(verification_status='PENDING').count()
        rejected_ngos = NGOProfile.objects.filter(verification_status='REJECTED').count()
        
        total_campaigns = Campaign.objects.count()
        total_donations = Donation.objects.count()
        pending_donations = Donation.objects.filter(status='AVAILABLE').count()
        
        total_amount = Donation.objects.aggregate(Sum('amount'))['amount__sum'] or 0.00

        return Response({
            "total_users": total_users,
            "total_ngos": total_ngos,
            "total_corporates": total_corporates,
            "verified_ngos": verified_ngos,
            "pending_ngos": pending_ngos,
            "rejected_ngos": rejected_ngos,
            "total_campaigns": total_campaigns,
            "total_donations": total_donations,
            "total_amount": total_amount,
            "pending_donations": pending_donations
        }, status=status.HTTP_200_OK)


class AdminUserListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = UserSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['username', 'email', 'organization_name']
    
    def get_queryset(self):
        qs = User.objects.all().order_by('-date_joined')
        role = self.request.query_params.get('role')
        status_param = self.request.query_params.get('status')
        
        if role == 'admin':
            qs = qs.filter(is_staff=True) | qs.filter(is_superuser=True)
        elif role == 'ngo':
            qs = qs.filter(is_ngo=True)
        elif role == 'corporate':
            qs = qs.filter(is_corporate=True)
        elif role == 'donor':
            qs = qs.filter(is_ngo=False, is_corporate=False, is_superuser=False, is_staff=False)
            
        if status_param == 'active':
            qs = qs.filter(is_active=True)
        elif status_param == 'suspended':
            qs = qs.filter(is_active=False)
            
        return qs.distinct()


class AdminUserActionView(generics.UpdateAPIView, generics.DestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = User.objects.all()
    
    def patch(self, request, pk, *args, **kwargs):
        user = self.get_object()
        action = request.data.get('action')
        
        if action == 'suspend':
            user.is_active = False
            user.save()
            return Response({"detail": "User suspended successfully."})
        elif action == 'activate':
            user.is_active = True
            user.save()
            return Response({"detail": "User activated successfully."})
        
        return Response({"detail": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)

class AdminCampaignListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = CampaignSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'description', 'ngo__username', 'ngo__organization_name']
    
    def get_queryset(self):
        return Campaign.objects.select_related('ngo').all().order_by('-created_at')

class AdminCampaignActionView(generics.DestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = Campaign.objects.all()
    
    def delete(self, request, pk, *args, **kwargs):
        campaign = self.get_object()
        campaign.delete()
        return Response({"detail": "Campaign deleted successfully."}, status=status.HTTP_204_NO_CONTENT)

class AdminDonationListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DonationSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'description', 'donor__username', 'donor_name', 'category']
    
    def get_queryset(self):
        return Donation.objects.select_related('donor').all().order_by('-created_at')
