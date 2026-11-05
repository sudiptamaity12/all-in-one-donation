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