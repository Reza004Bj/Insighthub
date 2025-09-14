# users/middleware.py
from django.utils.timezone import now
from django.contrib.auth import get_user_model

User = get_user_model()

class UpdateLastSeenMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        if request.user and request.user.is_authenticated:
            # update last_login to current time (cheap SQL update)
            User.objects.filter(pk=request.user.pk).update(last_login=now())
        return response
