from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    """
    Allows access only to admin users.
    """
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (
                request.user.is_staff
                or request.user.is_superuser
            )
        )


class IsVerifiedNGO(BasePermission):
    """
    Allows access only to verified NGOs.
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if not getattr(user, "is_ngo", False):
            return False

        try:
            return (
                user.ngo_profile.verification_status
                == "VERIFIED"
            )
        except Exception:
            return False


class IsOwnerOrAdminOrReadOnly(BasePermission):
    """
    Allows full access to object owner or admin/staff, read-only for SAFE_METHODS.
    Supports objects with .donor, .ngo, or .user attributes.
    """
    def has_object_permission(self, request, view, obj):
        from rest_framework.permissions import SAFE_METHODS
        if request.method in SAFE_METHODS:
            return True

        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.is_staff or request.user.is_superuser:
            return True

        owner = getattr(obj, 'donor', None) or getattr(obj, 'ngo', None) or getattr(obj, 'user', None)
        return owner == request.user
