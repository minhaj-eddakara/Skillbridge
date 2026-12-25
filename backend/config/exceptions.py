from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        if isinstance(detail, dict):
            if "detail" in detail:
                message = str(detail["detail"])
            else:
                first_key = next(iter(detail))
                first_val = detail[first_key]
                if isinstance(first_val, list) and first_val:
                    message = f"{first_key}: {first_val[0]}"
                else:
                    message = f"{first_key}: {first_val}"
        elif isinstance(detail, list) and detail:
            message = str(detail[0])
        else:
            message = str(detail)

        response.data = {
            "error": True,
            "message": message,
            "details": detail,
            "status_code": response.status_code,
        }
    return response
