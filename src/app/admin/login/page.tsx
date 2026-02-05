"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLogin() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.replace("/admin");
        router.refresh();
      }
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setErr(error.message);
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-6">
      <div className="w-full max-w-md">

        {/* LOGO */}
        <div className="flex flex-col items-center mb-6">
          <Image
            src="/logo.png"   // 🔴 PUT YOUR LOGO NAME HERE (public/logo.png)
            alt="Desi Kitchen"
            width={180}
            height={180}
            priority
          />
        </div>

        {/* CARD */}
        <form
          onSubmit={onSubmit}
          className="rounded-2xl bg-white p-8 shadow-sm border"
        >
          <h1 className="text-2xl font-semibold text-center mb-6 text-gray-900">
            Админ вход
          </h1>

          {/* EMAIL */}
          <label className="text-sm text-gray-600">Email</label>
          <input
            className="mt-1 mb-4 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-orange-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />

          {/* PASS */}
          <label className="text-sm text-gray-600">Password</label>
          <input
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-orange-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />

          {err && (
            <div className="mt-3 text-sm text-red-600 text-center">
              {err}
            </div>
          )}

          {/* BUTTON */}
          <button
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-orange-500 py-2.5 font-medium text-white hover:bg-orange-600 transition disabled:opacity-60"
          >
            {loading ? "Влизане..." : "Вход"}
          </button>
        </form>

        {/* FOOTER */}
        
      </div>
    </div>
  );
}