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
