import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
django.setup()

from core.models import User
from core.serializers import UserSerializer

users = User.objects.all()
data = UserSerializer(users, many=True).data
print(json.dumps(data, indent=2))
