import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db import IntegrityError
from django.db.models import Avg
from .models import Route, Feedback


def route_to_dict(r):
    return {"id": r.id, "name": r.name}


def feedback_to_dict(f):
    return {
        "id": f.id,
        "route_id": f.route_id,
        "route": f.route.name,
        "user_id": f.user_id,
        "rating": f.rating,
        "comment": f.comment,
        "trip_date": str(f.trip_date),
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["GET", "POST"])
def routes_list(request):
    if request.method == "GET":
        routes = Route.objects.all()
        return JsonResponse([route_to_dict(r) for r in routes], safe=False)

    data = json.loads(request.body)
    name = data.get("name", "").strip()
    if not name:
        return JsonResponse({"error": "name is required"}, status=400)
    if Route.objects.filter(name=name).exists():
        return JsonResponse({"error": "route already exists"}, status=400)
    route = Route.objects.create(name=name)
    return JsonResponse(route_to_dict(route), status=201)


@csrf_exempt
@require_http_methods(["GET", "PATCH", "DELETE"])
def route_detail(request, pk):
    try:
        route = Route.objects.get(pk=pk)
    except Route.DoesNotExist:
        return JsonResponse({"error": "route not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(route_to_dict(route))

    if request.method == "PATCH":
        data = json.loads(request.body)
        name = data.get("name", "").strip()
        if not name:
            return JsonResponse({"error": "name is required"}, status=400)
        route.name = name
        route.save()
        return JsonResponse(route_to_dict(route))

    route.delete()
    return JsonResponse({"message": "deleted"}, status=204)


# ── Feedback ──────────────────────────────────────────────────────────────────

VALID_SORT_FIELDS = {"rating", "-rating", "trip_date", "-trip_date"}
PAGE_SIZE = 5

@csrf_exempt
@require_http_methods(["GET", "POST"])
def feedback_list(request):
    if request.method == "GET":
        qs = Feedback.objects.select_related("route").all()

        # filter
        route_id = request.GET.get("route_id")
        if route_id:
            qs = qs.filter(route_id=route_id)
        user_id = request.GET.get("user_id")
        if user_id:
            qs = qs.filter(user_id=user_id)

        # sort
        sort = request.GET.get("sort", "-trip_date")
        if sort not in VALID_SORT_FIELDS:
            return JsonResponse({"error": f"sort must be one of {sorted(VALID_SORT_FIELDS)}"}, status=400)
        qs = qs.order_by(sort)

        # paginate
        try:
            page = max(1, int(request.GET.get("page", 1)))
        except ValueError:
            return JsonResponse({"error": "page must be an integer"}, status=400)
        total = qs.count()
        qs = qs[(page - 1) * PAGE_SIZE : page * PAGE_SIZE]

        return JsonResponse({
            "count": total,
            "page": page,
            "pages": -(-total // PAGE_SIZE),  # ceiling division
            "results": [feedback_to_dict(f) for f in qs],
        })

    data = json.loads(request.body)
    route_id = data.get("route_id")
    user_id = data.get("user_id", "").strip()
    rating = data.get("rating")
    comment = data.get("comment", "").strip()
    trip_date = data.get("trip_date")

    if not all([route_id, user_id, rating, comment, trip_date]):
        return JsonResponse({"error": "route_id, user_id, rating, comment and trip_date are required"}, status=400)

    if not isinstance(rating, int) or not (1 <= rating <= 5):
        return JsonResponse({"error": "rating must be an integer between 1 and 5"}, status=400)

    try:
        route = Route.objects.get(pk=route_id)
    except Route.DoesNotExist:
        return JsonResponse({"error": "route not found"}, status=404)

    try:
        feedback = Feedback.objects.create(
            route=route,
            user_id=user_id,
            rating=rating,
            comment=comment,
            trip_date=trip_date,
        )
    except IntegrityError:
        return JsonResponse({"error": "you already submitted feedback for this route on this date"}, status=400)

    return JsonResponse(feedback_to_dict(feedback), status=201)


@csrf_exempt
@require_http_methods(["GET", "PATCH", "DELETE"])
def feedback_detail(request, pk):
    try:
        feedback = Feedback.objects.select_related("route").get(pk=pk)
    except Feedback.DoesNotExist:
        return JsonResponse({"error": "feedback not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(feedback_to_dict(feedback))

    if request.method == "PATCH":
        data = json.loads(request.body)
        rating = data.get("rating")
        if rating is not None:
            if not isinstance(rating, int) or not (1 <= rating <= 5):
                return JsonResponse({"error": "rating must be between 1 and 5"}, status=400)
            feedback.rating = rating
        if "comment" in data:
            feedback.comment = data["comment"].strip()
        if "trip_date" in data:
            feedback.trip_date = data["trip_date"]
        feedback.save()
        return JsonResponse(feedback_to_dict(feedback))

    feedback.delete()
    return JsonResponse({"message": "deleted"}, status=204)


# ── Analytics ─────────────────────────────────────────────────────────────────

@require_http_methods(["GET"])
def analytics(request):
    data = (
        Route.objects.annotate(avg_rating=Avg("feedback_entries__rating"))
        .values("id", "name", "avg_rating")
        .order_by("name")
    )
    return JsonResponse(
        [
            {"id": r["id"], "route": r["name"], "avg_rating": round(r["avg_rating"], 2) if r["avg_rating"] else None}
            for r in data
        ],
        safe=False,
    )


# ── HTML form views ───────────────────────────────────────────────────────────

from django.shortcuts import render, redirect
from .forms import FeedbackForm


def home(request):
    if request.method == "POST":
        form = FeedbackForm(request.POST)
        if form.is_valid():
            feedback = form.save(commit=False)
            feedback.user = request.user
            feedback.save()
            return redirect("success")
    else:
        form = FeedbackForm()
    return render(request, "feedback/home.html", {"form": form})


def success(request):
    return render(request, "feedback/success.html")
