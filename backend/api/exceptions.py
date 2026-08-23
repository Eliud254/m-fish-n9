"""
DRF Custom Exception Handler for M-Fish API
Wraps all exceptions into a standardized JSON response format:
{
    "success": false,
    "error": "Human-readable error description",
    "status_code": 400,
    "details": { ... }
}
"""

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        error_msg = "An error occurred"
        
        if isinstance(response.data, dict):
            if 'detail' in response.data:
                error_msg = str(response.data['detail'])
            elif 'error' in response.data:
                error_msg = str(response.data['error'])
            else:
                first_key = next(iter(response.data))
                first_val = response.data[first_key]
                if isinstance(first_val, list) and first_val:
                    error_msg = f"{first_key}: {first_val[0]}"
                else:
                    error_msg = f"{first_key}: {first_val}"
        elif isinstance(response.data, list) and response.data:
            error_msg = str(response.data[0])

        custom_response_data = {
            'success': False,
            'error': error_msg,
            'status_code': response.status_code,
            'details': response.data
        }

        response.data = custom_response_data

    return response
