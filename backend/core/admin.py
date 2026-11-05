# pyrefly: ignore [missing-import]
from django.contrib import admin
from .models import User, NGOProfile

# Register your models here.
admin.site.register(User)
admin.site.register(NGOProfile)
