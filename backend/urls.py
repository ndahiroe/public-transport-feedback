from django.contrib import admin
from django.urls import path
from feedback import views

urlpatterns = [
    path("admin/", admin.site.urls),

    # HTML
    path("", views.home, name="home"),
    path("success/", views.success, name="success"),

    # Routes API
    path("api/routes/", views.routes_list, name="routes-list"),
    path("api/routes/<int:pk>/", views.route_detail, name="route-detail"),

    # Feedback API
    path("api/feedback/", views.feedback_list, name="feedback-list"),
    path("api/feedback/<int:pk>/", views.feedback_detail, name="feedback-detail"),

    # Analytics
    path("api/analytics/", views.analytics, name="analytics"),
]
