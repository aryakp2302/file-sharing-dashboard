from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from core.models import File, Folder

class Command(BaseCommand):
    def handle(self, *args, **kwargs):
        cutoff = timezone.now() - timedelta(days=7)

        File.objects.filter(is_deleted=True, deleted_at__lt=cutoff).delete()
        Folder.objects.filter(is_deleted=True, deleted_at__lt=cutoff).delete()

        self.stdout.write("Old trash cleaned")


# Run daily (Windows Task Scheduler / Linux cron):

# python manage.py cleanup_trash
