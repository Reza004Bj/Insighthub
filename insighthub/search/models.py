from django.db import models

# search/models.py
from django.db import models
from django.conf import settings

class SearchLog(models.Model):
    STATUS_CHOICES = (("success", "success"), ("fail", "fail"))

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    query = models.CharField(max_length=500)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.query} ({self.status}) by {self.user or 'anon'}"
