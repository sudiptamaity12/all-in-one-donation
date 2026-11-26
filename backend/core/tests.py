# pyrefly: ignore [missing-import]
from django.test import SimpleTestCase
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIRequestFactory

from core.exceptions import custom_exception_handler


class ExceptionHandlerTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def test_validation_error_is_formatted_with_detail_and_error(self):
        request = self.factory.get('/api/users/login/')
        exc = ValidationError({'detail': 'Invalid credentials'})

        response = custom_exception_handler(exc, context={'request': request})

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['detail'], 'Invalid credentials')
        self.assertEqual(response.data['error'], 'validation_error')


class SecurityPermissionTests(SimpleTestCase):
    def test_owner_or_admin_permission_logic(self):
        from core.permissions import IsOwnerOrAdminOrReadOnly
        from unittest.mock import MagicMock

        perm = IsOwnerOrAdminOrReadOnly()
        view = MagicMock()

        # Mock users
        owner = MagicMock()
        owner.is_authenticated = True
        owner.is_staff = False
        owner.is_superuser = False

        other_user = MagicMock()
        other_user.is_authenticated = True
        other_user.is_staff = False
        other_user.is_superuser = False

        admin_user = MagicMock()
        admin_user.is_authenticated = True
        admin_user.is_staff = True
        admin_user.is_superuser = False

        # Mock object
        obj = MagicMock()
        obj.donor = owner

        # SAFE_METHODS (GET) should allow anyone
        request_get = MagicMock(method='GET', user=other_user)
        self.assertTrue(perm.has_object_permission(request_get, view, obj))

        # Unsafe method (DELETE) for other user should be denied
        request_delete_other = MagicMock(method='DELETE', user=other_user)
        self.assertFalse(perm.has_object_permission(request_delete_other, view, obj))

        # Unsafe method (DELETE) for owner should be allowed
        request_delete_owner = MagicMock(method='DELETE', user=owner)
        self.assertTrue(perm.has_object_permission(request_delete_owner, view, obj))

        # Unsafe method (DELETE) for admin should be allowed
        request_delete_admin = MagicMock(method='DELETE', user=admin_user)
        self.assertTrue(perm.has_object_permission(request_delete_admin, view, obj))


class FileValidationSecurityTests(SimpleTestCase):
    def test_invalid_mime_header_rejected(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from core.serializers import _validate_safe_file
        from rest_framework.exceptions import ValidationError

        # File named .pdf but containing arbitrary text/script
        fake_pdf = SimpleUploadedFile("malicious.pdf", b"echo 'hack'", content_type="application/pdf")
        with self.assertRaises(ValidationError) as ctx:
            _validate_safe_file(fake_pdf, ['pdf'], 1024 * 1024, "Document")
        self.assertIn("valid PDF content", str(ctx.exception))

        # Valid PDF header
        real_pdf = SimpleUploadedFile("test.pdf", b"%PDF-1.4 test content", content_type="application/pdf")
        valid_res = _validate_safe_file(real_pdf, ['pdf'], 1024 * 1024, "Document")
        self.assertEqual(valid_res, real_pdf)

