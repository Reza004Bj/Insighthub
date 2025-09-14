from django.http import HttpResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from documents.models import Document  # your document model
import os

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_document(request, filename):
    """
    Serve the requested file as a download.
    """
    # Get the document object for this user
    doc = get_object_or_404(Document, file__icontains=filename, uploaded_by=request.user)

    file_path = doc.file.path
    if not os.path.exists(file_path):
        raise Http404("File not found")

    with open(file_path, 'rb') as f:
        response = HttpResponse(f.read(), content_type='application/octet-stream')
        response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
        return response
