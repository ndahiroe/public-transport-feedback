from django.contrib import admin
from .models import Feedback, Route


@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "route", "user_id", "rating", "trip_date")
    list_filter = ("rating", "trip_date", "route")
    search_fields = ("comment", "user_id", "route__name")
