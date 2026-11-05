import os
import sys
import traceback

BACKEND_DIR = r'c:\Users\SUDIPTA\OneDrive\Desktop\DONATION\backend'
LOG_PATH = os.path.join(BACKEND_DIR, 'migrations_run.log')

# Force working directory and sys.path
os.chdir(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

os.environ['DJANGO_SETTINGS_MODULE'] = 'core_project.settings'

try:
    # pyrefly: ignore [missing-import]
    import django
    django.setup()
    
    # pyrefly: ignore [missing-import]
    from django.core.management import call_command
    from io import StringIO
    
    out = StringIO()
    err = StringIO()
    
    call_command('migrate', stdout=out, stderr=err)
    
    result_out = out.getvalue()
    result_err = err.getvalue()
    
    with open(LOG_PATH, 'w', encoding='utf-8') as f:
        f.write("=== STDOUT ===\n")
        f.write(result_out)
        f.write("\n=== STDERR ===\n")
        f.write(result_err)
        f.write("\n=== DONE ===\n")
    
    print("STDOUT:", result_out)
    print("STDERR:", result_err)
    print("Migration complete. Log written to:", LOG_PATH)
    
except Exception:
    with open(LOG_PATH, 'w', encoding='utf-8') as f:
        f.write("EXCEPTION:\n")
        traceback.print_exc(file=f)
    traceback.print_exc()
