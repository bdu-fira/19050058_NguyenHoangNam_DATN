from django.apps import AppConfig


class ApiMasterConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api_master'
    def ready(self):
        import api_master.signals
        