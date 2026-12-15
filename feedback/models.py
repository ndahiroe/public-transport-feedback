from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class Route(models.Model):
    name = models.CharField(max_length=150, unique=True)

    class Meta:
        db_table = "routes"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Feedback(models.Model):
    route = models.ForeignKey(
        Route,
        on_delete=models.CASCADE,
        related_name="feedback_entries",
        db_column="route_id",
    )
    user_id = models.CharField(max_length=36)  # Supabase Auth UUID
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField()
    trip_date = models.DateField()

    class Meta:
        db_table = "feedback"
        ordering = ["-trip_date"]
        verbose_name_plural = "feedback"
        constraints = [
            models.UniqueConstraint(
                fields=["user_id", "route", "trip_date"],
                name="unique_feedback_per_user_route_day",
            )
        ]

    def __str__(self):
        return f"{self.route} — {self.rating}/5"
