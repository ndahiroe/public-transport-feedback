"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../lib/api";
import { createClient } from "../lib/supabase";
import { Route } from "../types";

export default function ManageRoutes() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user || data.user.user_metadata?.role !== "admin") {
        router.push("/");
      }
    });
    apiFetch<Route[]>("/api/routes/").then(setRoutes).finally(() => setLoading(false));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const route = await apiFetch<Route>("/api/routes/", {
        method: "POST",
        body: JSON.stringify({ name: newName }),
      });
      setRoutes((r) => [...r, route]);
      setNewName("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to add route");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this route?")) return;
    await apiFetch(`/api/routes/${id}/`, { method: "DELETE" });
    setRoutes((r) => r.filter((x) => x.id !== id));
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Manage Routes</h1>

      {/* Add route form */}
      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input required className="flex-1 border rounded px-3 py-2 text-sm"
          placeholder="Route name e.g. Kigali - Huye"
          value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
          Add Route
        </button>
      </form>
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {loading && <p className="text-gray-500">Loading...</p>}

      <div className="space-y-2">
        {routes.map((r) => (
          <div key={r.id} className="flex justify-between items-center bg-white border rounded-lg px-4 py-3">
            <span className="text-gray-800">{r.name}</span>
            <button onClick={() => handleDelete(r.id)}
              className="text-red-500 text-sm hover:text-red-700">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}
