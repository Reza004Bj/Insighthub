# documents/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add("notifications", self.channel_name)
        await self.accept()
        print("WebSocket connected")

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard("notifications", self.channel_name)
        print("WebSocket disconnected", close_code)

    def notify(self, event):
        message = event["message"]
        print("Sending WS message:", message)  # DEBUG
        self.send(text_data=json.dumps(message))
        print("sent")
