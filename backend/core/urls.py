# pyrefly: ignore [missing-import]
from django.urls import path
# pyrefly: ignore [missing-import]
from rest_framework_simplejwt.views import TokenRefreshView
# pyrefly: ignore [missing-import]
from .views import (
    RegisterView, CustomTokenObtainPairView, NGOStatusView,
    NGOVerificationSubmitView, SecureDocumentDownloadView,
    AdminNGOListView, AdminNGOVerifyView
)
from . import admin_views
from . import views

# pyrefly: ignore [missing-import]
urlpatterns = [
    # pyrefly: ignore [missing-import]
    path('register/', RegisterView.as_view(), name='register'),
    # pyrefly: ignore [missing-import]
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    # pyrefly: ignore [missing-import]
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    path('ngo/status/', NGOStatusView.as_view(), name='ngo_status'),
    path('ngo/verify/', NGOVerificationSubmitView.as_view(), name='ngo_verify'),
    path('ngo/document/<int:profile_id>/<str:doc_field>/', SecureDocumentDownloadView.as_view(), name='ngo_document'),
    path('admin/ngo-list/', AdminNGOListView.as_view(), name='admin_ngo_list'),
    path('admin/ngo-verify/<int:profile_id>/', AdminNGOVerifyView.as_view(), name='admin_ngo_verify'),
    
    # Password Reset
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='forgot_password'),
    path('resend-otp/', views.ResendOTPView.as_view(), name='resend_otp'),
    path('verify-reset-otp/', views.VerifyOTPView.as_view(), name='verify_reset_otp'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='reset_password'),
]
