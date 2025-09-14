from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application
import documents.routing
import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "insighthub.settings")

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(documents.routing.websocket_urlpatterns)
    ),
})
