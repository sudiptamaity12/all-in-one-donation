# pyrefly: ignore [missing-import]
from django.apps import AppConfig

# pyrefly: ignore [missing-import]
class CoreConfig(AppConfig):
    # pyrefly: ignore [missing-import]
    name = 'core'

    def ready(self):
        # pyrefly: ignore [missing-import]
        import core.signals
