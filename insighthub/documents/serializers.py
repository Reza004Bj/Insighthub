# documents/serializers.py
from rest_framework import serializers
from .models import Document
import os

class DocumentSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    size = serializers.SerializerMethodField()
    user = serializers.SerializerMethodField()
    date = serializers.DateTimeField(source="uploaded_at", format="%Y-%m-%d", read_only=True)
    status = serializers.CharField(default="uploaded", read_only=True)
    content = serializers.CharField(source="extracted_text", read_only=True)  # << added this line

    class Meta:
        model = Document
        fields = ["id", "name", "size", "user", "date", "status", "file", "content"]
        read_only_fields = ["uploaded_at", "uploaded_by", "extracted_text"]

    def get_name(self, obj):
        return os.path.basename(obj.file.name)

    def get_size(self, obj):
        try:
            return obj.file.size
        except:
            return None

    def get_user(self, obj):
        return obj.uploaded_by.email if obj.uploaded_by else "Unknown"
