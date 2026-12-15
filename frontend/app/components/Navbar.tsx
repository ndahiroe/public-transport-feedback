"use client";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "../lib/supabase";
import type { User } from "@supabase/supabase-js";

function NavbarInner() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("passenger");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setRole(data.user?.user_metadata?.role ?? "passenger");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setRole(session?.user?.user_metadata?.role ?? "passenger");
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (pathname === "/login") return null;

  return (
    <nav className="bg-white border-b px-6 py-3 flex justify-between items-center">
      <Link href="/" className="font-bold text-blue-600 text-lg">🚌 Transport Feedback</Link>

      <div className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            {role === "passenger" && (
              <>
                <Link href="/" className={`hover:text-blue-600 ${pathname === "/" ? "text-blue-600 font-semibold" : "text-gray-600"}`}>My Feedback</Link>
                <Link href="/feedback/new" className={`hover:text-blue-600 ${pathname === "/feedback/new" ? "text-blue-600 font-semibold" : "text-gray-600"}`}>Submit Feedback</Link>
              </>
            )}
            {role === "admin" && (
              <>
                <Link href="/" className={`hover:text-blue-600 ${pathname === "/" ? "text-blue-600 font-semibold" : "text-gray-600"}`}>All Feedback</Link>
                <Link href="/analytics" className={`hover:text-purple-600 ${pathname === "/analytics" ? "text-purple-600 font-semibold" : "text-gray-600"}`}>📊 Analytics</Link>
                <Link href="/routes" className={`hover:text-blue-600 ${pathname === "/routes" ? "text-blue-600 font-semibold" : "text-gray-600"}`}>Manage Routes</Link>
              </>
            )}
            <span className="text-gray-400">|</span>
            <span className="text-gray-500">{role === "admin" ? "👑 Admin" : "🧑 Passenger"}</span>
            <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Logout</button>
          </>
        ) : (
          <Link href="/login" className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}
