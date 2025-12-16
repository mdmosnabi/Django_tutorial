from django.contrib import admin
from django.apps import apps

apps_model = apps.get_app_config('shop').get_models()

for item in apps_model:
    try:
        admin.site.register(item)
    except:
        pass
