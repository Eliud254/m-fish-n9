from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny

class ExampleViewSet(viewsets.ViewSet):
    """
    A simple ViewSet for testing the API.
    """
    permission_classes = [AllowAny]

    def list(self, request):
        """
        Returns a simple message to test the API.
        """
        return Response({
            'message': 'Welcome to the M-Fish API!',
            'status': 'success',
            'data': {
                'version': '1.0.0',
                'documentation': '/api/docs/'  # We'll add API documentation later
            }
        })

    @action(detail=False, methods=['post'])
    def test_post(self, request):
        """
        A test endpoint for POST requests.
        """
        return Response({
            'message': 'POST request received',
            'data': request.data
        })
