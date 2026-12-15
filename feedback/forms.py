from django import forms
from .models import Feedback, Route


class FeedbackForm(forms.ModelForm):
    route = forms.ModelChoiceField(queryset=Route.objects.all(), empty_label="Select a route")

    class Meta:
        model = Feedback
        fields = ["route", "user_id", "rating", "comment", "trip_date"]
        widgets = {
            "trip_date": forms.DateInput(attrs={"type": "date"}),
            "rating": forms.Select(choices=[(i, f"{i} ★") for i in range(1, 6)]),
        }
