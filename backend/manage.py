#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
# pyrefly: ignore [missing-import]
import os
# pyrefly: ignore [missing-import]
import sys

# pyrefly: ignore [missing-import]
def main():
    """Run administrative tasks."""
    # pyrefly: ignore [missing-import]
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
    try:
        # pyrefly: ignore [missing-import]
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        # pyrefly: ignore [missing-import]
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
