from django.urls import path
import dprevived_plugin.api.dprevived as dprevived
from dprevived_plugin.logout import clear_session_and_cookies
app_name = "dprevived_plugin"

urlpatterns = [
    path("api/mark-read-thread/<int:thread_pk>/",dprevived.mark_thread_read),
    path("api/mark-read-category/<int:category_pk>/",dprevived.mark_category_read),
    path("api/check-free-space/",dprevived.check_free_space),
    path("api/set-post-limit/<int:post_limit>/",dprevived.set_post_limit),
    path('logout-clear/', clear_session_and_cookies, name='logout_clear'),
]
