"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import { createClient } from "../../lib/supabase";
import { Route } from "../../types";

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
          className={`text-3xl transition-colors ${s <= (hovered || value) ? "text-yellow-400" : "text-gray-300"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function NewFeedback() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [form, setForm] = useState({ route_id: "", user_id: "", rating: 0, comment: "", trip_date: "" });
  const [authError, setAuthError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Route[]>("/api/routes/").then(setRoutes).catch(() => {});
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) setAuthError("You must be logged in to submit feedback.");
      else setForm((f) => ({ ...f, user_id: data.user!.id }));
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.rating) return setError("Please select a rating.");
    setSubmitting(true);
    try {
      await apiFetch("/api/feedback/", {
        method: "POST",
        body: JSON.stringify({ ...form, route_id: Number(form.route_id), rating: Number(form.rating) }),
      });
      router.push("/");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <button onClick={() => router.push("/")} className="text-blue-600 hover:underline text-sm mb-4">← Back</button>
      <h1 className="text-xl font-bold mb-6">Submit Feedback</h1>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
      {authError && <p className="text-red-500 text-sm mb-4">{authError} <a href="/login" className="underline">Login here</a></p>}

      <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded-lg p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium mb-1">Route</label>
          <select required className="w-full border rounded px-3 py-2 text-sm"
            value={form.route_id} onChange={(e) => setForm({ ...form, route_id: e.target.value })}>
            <option value="">Select a route</option>
            {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">User ID</label>
          <input readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100"
            value={form.user_id || "(login required)"} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Rating</label>
          <StarPicker value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Comment</label>
          <textarea required rows={3} className="w-full border rounded px-3 py-2 text-sm"
            placeholder="Share your experience..."
            value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Trip Date</label>
          <input required type="date" className="w-full border rounded px-3 py-2 text-sm"
            value={form.trip_date} onChange={(e) => setForm({ ...form, trip_date: e.target.value })} />
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
          {submitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </main>
  );
}
