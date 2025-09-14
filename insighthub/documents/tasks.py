from celery import shared_task
from .models import Document
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import logging
import os

# For file type extraction
import PyPDF2
import docx

logger = logging.getLogger(__name__)

def extract_text(doc):
    """
    Detect file type and extract text accordingly.
    Supports: .txt, .pdf, .docx
    """
    file_name = doc.file.name.lower()
    content = ""

    try:
        if file_name.endswith(".txt"):
            # Read plain text
            doc.file.open("r")
            content = doc.file.read()
            doc.file.close()
        elif file_name.endswith(".pdf"):
            # Extract text from PDF
            doc.file.open("rb")
            reader = PyPDF2.PdfReader(doc.file)
            content = " ".join([page.extract_text() or "" for page in reader.pages])
            doc.file.close()
        elif file_name.endswith(".docx"):
            # Extract text from Word document
            doc.file.open("rb")
            docx_doc = docx.Document(doc.file)
            content = "\n".join([p.text for p in docx_doc.paragraphs])
            doc.file.close()
        else:
            logger.warning(f"Unsupported file type: {file_name}")
    except Exception as e:
        logger.error(f"Error extracting text from {file_name}: {e}")

    return content


@shared_task
def process_document(document_id):
    logger.info(f"Start processing document {document_id}")
    doc = Document.objects.get(id=document_id)

    # Update status to processing
    doc.status = "processing"
    doc.save()

    # Extract content
    doc.extracted_text = extract_text(doc)
    doc.status = "ready"
    doc.save()
    logger.info(f"Document {doc.id} processed and saved with extracted content")

    # Notify WebSocket group
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        "notifications",
        {
            "type": "notify",
            "message": {
                "id": doc.id,
                "title": doc.title,
                "status": doc.status,
                "content_preview": doc.extracted_text[:50]  # preview only
            },
        },
    )
    logger.info(f"WebSocket notification sent for document {doc.id}")
