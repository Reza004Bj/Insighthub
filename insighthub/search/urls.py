from django.urls import path
from .views import search_documents_test

urlpatterns = [
    path("", search_documents_test, name="api_search_documents_test"),
]
