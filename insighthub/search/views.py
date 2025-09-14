# search/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from django.db.models import Q
from documents.models import Document
from .models import SearchLog

@api_view(["GET"])
@permission_classes([IsAuthenticatedOrReadOnly])
def search_documents_test(request):
    print("hi")
    q = request.GET.get("q", "").strip()
    print("hii")
    hits = Document.objects.filter(
        Q(title__icontains=q) | Q(extracted_text__icontains=q),
        status="ready"
    ) if q else Document.objects.none()
    print("hi3")
    status = "success" if hits.exists() else "fail"
    print("hi4")
    SearchLog.objects.create(
        user=request.user if request.user.is_authenticated else None,
        query=q,
        status=status
    )
    print("hi")

    results = []
    for doc in hits:
        snippet = ""
        if doc.extracted_text:
            idx = doc.extracted_text.lower().find(q.lower())
            if idx >= 0:
                start = max(0, idx - 120)
                end = min(len(doc.extracted_text), idx + 120)
                snippet = doc.extracted_text[start:end].strip()
            else:
                snippet = doc.extracted_text[:240]

        results.append({
            "id": doc.id,
            "title": doc.title,
            "name": doc.file.name.split("/")[-1],
            "file": request.build_absolute_uri(doc.file.url),
            "snippet": snippet,
            "uploaded_at": doc.uploaded_at,
            "uploaded_by": doc.uploaded_by.email if doc.uploaded_by else None,
        })

    return Response({"results": results})
