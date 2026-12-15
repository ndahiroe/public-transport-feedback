"use client";
import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import { Feedback } from "../../types";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-2xl">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? "text-yellow-400" : "text-gray-300"}>★</span>
      ))}
    </span>
  );
}

function FeedbackDetailInner() {
  const { id } = useParams();
  const router = useRouter();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Feedback>(`/api/feedback/${id}/`)
      .then(setFeedback)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm("Delete this feedback?")) return;
    await apiFetch(`/api/feedback/${id}/`, { method: "DELETE" });
    router.push("/");
  }

  if (loading) return <p className="p-6 text-gray-500">Loading...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!feedback) return null;

  return (
    <main className="max-w-xl mx-auto p-6">
      <button onClick={() => router.push("/")} className="text-blue-600 hover:underline text-sm mb-4">← Back</button>
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h1 className="text-xl font-bold mb-1">{feedback.route}</h1>
        <Stars rating={feedback.rating} />
        <p className="text-gray-700 mt-4">{feedback.comment}</p>
        <p className="text-gray-400 text-sm mt-4">Trip date: {feedback.trip_date}</p>
        <p className="text-gray-400 text-sm">User: {feedback.user_id}</p>
        <button
          onClick={handleDelete}
          className="mt-6 bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </main>
  );
}

export default function FeedbackDetail() {
  return (
    <Suspense fallback={<p className="p-6 text-gray-500">Loading...</p>}>
      <FeedbackDetailInner />
    </Suspense>
  );
}
