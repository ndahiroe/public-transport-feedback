# Replaces all previous migrations — tables already exist in Supabase.
from django.db import migrations, models
import django.core.validators
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Route",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=150, unique=True)),
            ],
            options={"db_table": "routes", "ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="Feedback",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("route", models.ForeignKey(db_column="route_id", on_delete=django.db.models.deletion.CASCADE, related_name="feedback_entries", to="feedback.route")),
                ("user_id", models.CharField(max_length=36)),
                ("rating", models.PositiveSmallIntegerField(validators=[django.core.validators.MinValueValidator(1), django.core.validators.MaxValueValidator(5)])),
                ("comment", models.TextField()),
                ("trip_date", models.DateField()),
            ],
            options={
                "db_table": "feedback",
                "ordering": ["-trip_date"],
                "verbose_name_plural": "feedback",
            },
        ),
        migrations.AddConstraint(
            model_name="feedback",
            constraint=models.UniqueConstraint(
                fields=["user_id", "route", "trip_date"],
                name="unique_feedback_per_user_route_day",
            ),
        ),
    ]
