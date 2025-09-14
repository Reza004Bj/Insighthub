from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils.timezone import now
from django.db.models.functions import TruncDate
from django.db.models import Count
from datetime import timedelta
from django.contrib.auth import get_user_model

from documents.models import Document
from search.models import SearchLog

User = get_user_model()

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def stats_view(request):
    today = now().date()
    uploads_today = Document.objects.filter(uploaded_at__date=today).count()
    total_uploads = Document.objects.count()
    online_today = User.objects.filter(last_login__date=today).count()
    searches_total = SearchLog.objects.count()
    success_total = SearchLog.objects.filter(status="success").count()
    success_rate = round(success_total / searches_total * 100, 2) if searches_total > 0 else 0

    return Response({
        "uploads": {"number": uploads_today, "updated": "Today"},
        "total_uploads": total_uploads,
        "online": {"number": online_today, "updated": "Today"},
        "searches": {"number": searches_total, "updated": "Now"},
        "successRate": {"number": f"{success_rate}%", "updated": "Now"},
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def users_view(request):
    users = User.objects.filter(last_login__isnull=False).order_by("-last_login")[:10]
    data = [
        {"user": u.email or getattr(u, "username", "unknown"), "lastActive": u.last_login.strftime("%Y-%m-%d %H:%M")}
        for u in users
    ]
    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def searches_view(request):
    logs = SearchLog.objects.select_related("user").order_by("-created_at")[:10]
    data = [
        {"user": log.user.email if log.user else "Anonymous", "search": log.query, "status": log.status}
        for log in logs
    ]
    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def activity_view(request):
    # last 7 days (including today)
    week_ago = now().date() - timedelta(days=6)
    labels = [(week_ago + timedelta(days=i)) for i in range(7)]

    uploads_qs = (
        Document.objects.filter(uploaded_at__date__gte=week_ago)
        .annotate(day=TruncDate("uploaded_at"))
        .values("day")
        .annotate(count=Count("id"))
        .order_by("day")
    )
    uploads_map = {u["day"]: u["count"] for u in uploads_qs}
    uploads_list = [uploads_map.get(d, 0) for d in labels]

    online_list = [User.objects.filter(last_login__date=d).count() for d in labels]

    searches_qs = (
        SearchLog.objects.filter(created_at__date__gte=week_ago)
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(count=Count("id"))
        .order_by("day")
    )
    searches_map = {s["day"]: s["count"] for s in searches_qs}
    searches_list = [searches_map.get(d, 0) for d in labels]

    return Response({
        "labels": [d.strftime("%b %d") for d in labels],
        "uploads": uploads_list,
        "online": online_list,
        "searches": searches_list,
    })
