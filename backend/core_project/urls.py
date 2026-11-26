# pyrefly: ignore [missing-import]
from django.contrib import admin
# pyrefly: ignore [missing-import]
from django.urls import path, include, re_path
# pyrefly: ignore [missing-import]
from django.conf import settings
# pyrefly: ignore [missing-import]
from django.views.generic import TemplateView
# pyrefly: ignore [missing-import]
from django.conf.urls.static import static
# pyrefly: ignore [missing-import]
from rest_framework import permissions
# pyrefly: ignore [missing-import]
from drf_yasg.views import get_schema_view
# pyrefly: ignore [missing-import]
from drf_yasg import openapi

schema_view = get_schema_view(
    openapi.Info(
        title="GiveHope API",
        default_version='v1',
        description="API documentation for GiveHope platform",
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

from core.admin_views import (
    AdminDashboardStatsView, AdminUserListView, AdminUserActionView,
    AdminCampaignListView, AdminCampaignActionView, AdminDonationListView
)
from core.views import SecureProtectedMediaView

urlpatterns = [
    # Intercept sensitive media paths before general media serving
    re_path(r'^media/(?P<path>(ngo_documents|payment_proofs)/.*)$', SecureProtectedMediaView.as_view(), name='secure_media'),

    path('admin/', admin.site.urls),
    path('api/users/', include('core.urls')),
    path('api/admin/stats/', AdminDashboardStatsView.as_view(), name='api_admin_stats'),
    path('api/admin/users/', AdminUserListView.as_view(), name='api_admin_users'),
    path('api/admin/users/<int:pk>/', AdminUserActionView.as_view(), name='api_admin_user_action'),
    path('api/admin/campaigns/', AdminCampaignListView.as_view(), name='api_admin_campaigns'),
    path('api/admin/campaigns/<int:pk>/', AdminCampaignActionView.as_view(), name='api_admin_campaign_action'),
    path('api/admin/donations/', AdminDonationListView.as_view(), name='api_admin_donations'),
    path('api/', include('donations.urls')),
    
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    re_path(r'^(?!api|admin|swagger|media).*$', TemplateView.as_view(template_name='index.html')),

]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
