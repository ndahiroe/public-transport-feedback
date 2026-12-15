"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "./lib/api";
import { createClient } from "./lib/supabase";
import { Feedback } from "./types";

interface PaginatedFeedback {
  count: number;
  page: number;
  pages: number;
  results: Feedback[];
}

function Stars({ rating }: { rating: number }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? "text-yellow-400" : "text-gray-300"}>★</span>
      ))}
    </span>
  );
}

export default function Home() {
  const router = useRouter();
  const [data, setData] = useState<PaginatedFeedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("-trip_date");
  const [role, setRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setRole(data.user.user_metadata?.role ?? "passenger");
      setUserId(data.user.id);
    });
  }, [router]);

  useEffect(() => {
    if (!role || !userId) return;
    setLoading(true);

    // passengers filter by their own user_id, admins see all
    const userFilter = role === "passenger" ? `&user_id=${userId}` : "";
    apiFetch<PaginatedFeedback>(`/api/feedback/?page=${page}&sort=${sort}${userFilter}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, sort, role, userId]);

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          {role === "admin" ? "All Feedback" : "My Feedback"}
        </h1>
        {role === "passenger" && (
          <Link href="/feedback/new" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
            + Submit Feedback
          </Link>
        )}
      </div>

      {/* Sort controls */}
      <div className="flex items-center gap-2 mb-4 text-sm flex-wrap">
        <span className="text-gray-500">Sort by:</span>
        {[
          { label: "Newest", value: "-trip_date" },
          { label: "Oldest", value: "trip_date" },
          { label: "Highest rated", value: "-rating" },
          { label: "Lowest rated", value: "rating" },
        ].map((opt) => (
          <button key={opt.value} onClick={() => { setSort(opt.value); setPage(1); }}
            className={`px-3 py-1 rounded border ${sort === opt.value ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 hover:border-blue-400"}`}>
            {opt.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {!loading && !error && data?.results.length === 0 && (
        <p className="text-gray-400">
          {role === "passenger" ? "You haven't submitted any feedback yet." : "No feedback found."}
        </p>
      )}

      <div className="space-y-4">
        {data?.results.map((f) => (
          <Link key={f.id} href={`/feedback/${f.id}`}>
            <div className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer bg-white">
              <div className="flex justify-between items-start">
                <span className="font-semibold text-gray-800">{f.route}</span>
                <Stars rating={f.rating} />
              </div>
              <p className="text-gray-600 text-sm mt-1 line-clamp-2">{f.comment}</p>
              <div className="flex justify-between mt-2">
                <p className="text-gray-400 text-xs">{f.trip_date}</p>
                {role === "admin" && <p className="text-gray-400 text-xs">user: {f.user_id.slice(0, 8)}...</p>}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-6 text-sm">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100">← Prev</button>
          <span className="text-gray-600">Page {data.page} of {data.pages}</span>
          <button onClick={() => setPage((p) => Math.min(data.pages, p + 1))} disabled={page === data.pages}
            className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100">Next →</button>
        </div>
      )}

      {data && <p className="text-center text-gray-400 text-xs mt-2">{data.count} total entries</p>}
    </main>
  );
}
