from django.db import models
from django.contrib.auth import get_user_model
from django.conf import settings

User = get_user_model()

def upload_to(instance, filename):
    # store files in MEDIA_ROOT/documents/user_<id>/filename
    return f'documents/user_{instance.uploaded_by.id}/{filename}'

class Document(models.Model):
    STATUS_CHOICES = [
        ("uploaded", "Uploaded"),
        ("processing", "Processing"),
        ("ready", "Ready"),
        ("failed", "Failed"),
    ]

    title = models.CharField(max_length=255)
    file = models.FileField(upload_to=upload_to)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    # New fields for async processing
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="uploaded")
    extracted_text = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.file.name} by {self.uploaded_by.email}"
