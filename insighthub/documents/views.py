
import os
from django.http import JsonResponse
from elasticsearch import Elasticsearch
from django.http import HttpResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Document
from .serializers import DocumentSerializer
from .tasks import process_document
from rest_framework.decorators import api_view, permission_classes
from django.db.models import Q
from django.contrib.auth import get_user_model

# Document List & Upload
class DocumentListCreateView(generics.ListCreateAPIView):
    """
    List all documents of the logged-in user
    and allow uploading new documents.
    """
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Document.objects.filter(uploaded_by=self.request.user)

    def perform_create(self, serializer):
        """
        Save the document, mark status as uploaded,
        and trigger async Celery task.
        """
        doc = serializer.save(uploaded_by=self.request.user, status="uploaded")
        process_document.delay(doc.id)


# Download a document
def download_document(request, filename):
    """
    Download a file uploaded by the current user.
    """
    doc = get_object_or_404(Document, file__icontains=filename, uploaded_by=request.user)
    file_path = doc.file.path
    if not file_path or not os.path.exists(file_path):
        raise Http404("File not found")

    with open(file_path, 'rb') as f:
        response = HttpResponse(f.read(), content_type='application/octet-stream')
        response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
        return response




User = get_user_model()

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_documents(request):
    keyword = request.GET.get("search", "").strip()
    owner = request.GET.get("owner", "").strip()
    start_date = request.GET.get("start_date")
    end_date = request.GET.get("end_date")
    ordering = request.GET.get("ordering", "")

    queryset = Document.objects.all()

    if keyword:
        queryset = queryset.filter(
            Q(title__icontains=keyword) |
            Q(extracted_text__icontains=keyword)
        )

    if owner:
        queryset = queryset.filter(
            Q(uploaded_by_username_icontains=owner) |
            Q(uploaded_by_email_icontains=owner)
        )

    if start_date:
        queryset = queryset.filter(uploaded_at_date_gte=start_date)
    if end_date:
        queryset = queryset.filter(uploaded_at_date_lte=end_date)

    if ordering == "title":
        queryset = queryset.order_by("title")
    elif ordering == "date-newest":
        queryset = queryset.order_by("-uploaded_at")
    elif ordering == "date-oldest":
        queryset = queryset.order_by("uploaded_at")

    serializer = DocumentSerializer(queryset, many=True)
    return Response(serializer.data)
