"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../lib/api";
import { AnalyticsItem } from "../types";

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span>
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= filled ? "text-yellow-400" : "text-gray-300"}>★</span>
      ))}
    </span>
  );
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<AnalyticsItem[]>("/api/analytics/")
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📊 Analytics</h1>
        <Link href="/" className="text-blue-600 hover:underline text-sm">← Back</Link>
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {!loading && !error && data.length === 0 && <p className="text-gray-400">No data yet.</p>}

      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.id} className="bg-white border rounded-lg p-4 shadow-sm flex justify-between items-center">
            <span className="font-medium text-gray-800">{item.route}</span>
            <div className="text-right">
              <Stars rating={item.avg_rating ?? 0} />
              <p className="text-sm text-gray-500">
                {item.avg_rating !== null ? `${item.avg_rating} / 5` : "No ratings"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
