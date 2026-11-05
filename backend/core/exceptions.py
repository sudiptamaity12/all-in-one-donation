from rest_framework import status
from rest_framework.exceptions import (
    AuthenticationFailed,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def _extract_detail(detail):
    if isinstance(detail, dict):
        if isinstance(detail.get('detail'), str):
            return detail['detail']
        if isinstance(detail.get('message'), str):
            return detail['message']
        if isinstance(detail.get('error'), str):
            return detail['error']
        for value in detail.values():
            if isinstance(value, str):
                return value
            if isinstance(value, (list, tuple)) and value:
                return value[0]
        return 'Request failed.'
    if isinstance(detail, (list, tuple)) and detail:
        return detail[0]
    if isinstance(detail, str):
        return detail
    return 'Request failed.'


def custom_exception_handler(exc, context=None):
    response = drf_exception_handler(exc, context)

    if response is not None:
        detail = _extract_detail(response.data)
        error_code = 'server_error'

        if isinstance(exc, ValidationError):
            error_code = 'validation_error'
        elif isinstance(exc, AuthenticationFailed):
            error_code = 'authentication_failed'
        elif isinstance(exc, PermissionDenied):
            error_code = 'permission_denied'
        elif isinstance(exc, Throttled):
            error_code = 'throttled'

        payload = {
            'detail': detail,
            'error': error_code,
        }
        return Response(payload, status=response.status_code)

    if hasattr(exc, 'status_code'):
        return Response(
            {'detail': str(exc), 'error': 'request_error'},
            status=getattr(exc, 'status_code', status.HTTP_500_INTERNAL_SERVER_ERROR),
        )

    return Response(
        {'detail': 'An unexpected error occurred.', 'error': 'server_error'},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
