from django.contrib.auth import logout
from django.shortcuts import redirect, render
from django.views.decorators.http import require_POST
from logging import getLogger
logger = getLogger("the-photo")

# Using @require_POST is recommended for logout views to prevent CSRF logout attacks

def clear_session_and_cookies(request):
    # 1. Close the user's session and remove server-side session data
    logout(request)
    # Note: If you don't use django.contrib.auth, use:
    # request.session.flush()

    # 2. Create the response object (render a confirmation page or redirect)
    response = render(request, 'misago/logout.html')
    # Alternatively: response = redirect('home')

    # 3. Drop all cookies present in the incoming request
    logger.info(request.META)
    logger.info(request.COOKIES)
    for cookie_name in request.COOKIES:
        response.delete_cookie(cookie_name)
    response["Clear-Site-Data"] = '"cache", "storage", "cookies"'
    response["Cache-Control"] =  "no-cache"
    return response
