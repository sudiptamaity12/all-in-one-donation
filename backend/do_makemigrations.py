import os
import sys

BACKEND_DIR = r'c:\Users\SUDIPTA\OneDrive\Desktop\DONATION\backend'
os.chdir(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

os.environ['DJANGO_SETTINGS_MODULE'] = 'core_project.settings'

import django
django.setup()

from django.core.management import call_command

call_command('makemigrations', 'core')
call_command('makemigrations', 'donations')
call_command('migrate', 'core')
call_command('migrate', 'donations')
