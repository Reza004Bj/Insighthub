from django.urls import path
from . import views

urlpatterns = [
    path("stats/", views.stats_view, name="dashboard_stats"),
    path("users/", views.users_view, name="dashboard_users"),
    path("searches/", views.searches_view, name="dashboard_searches"),
    path("activity/", views.activity_view, name="dashboard_activity"),
]
