"""
ASGI config for core_project project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

# pyrefly: ignore [missing-import]
# pyrefly: ignore [missing-import]
import os
# pyrefly: ignore [missing-import]
from django.core.asgi import get_asgi_application

# pyrefly: ignore [missing-import]
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')

# pyrefly: ignore [missing-import]
application = get_asgi_application()
