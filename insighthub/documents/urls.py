from django.urls import path
from .views import DocumentListCreateView
from .views import search_documents
from . import views

urlpatterns = [
    path('documents/', DocumentListCreateView.as_view(), name='document-list-create'),
    path("search/", search_documents, name="document-search"),
    path("search/", views.search_documents, name="search-documents"),
]
