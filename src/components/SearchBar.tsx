"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export function SearchBar({
  value,
  onChange,
  placeholder = "What do you want to search for?",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const [loadingLuck, setLoadingLuck] = useState(false);

  const hasValue = useMemo(() => value.trim().length > 0, [value]);

  async function goRandom() {
    if (loadingLuck) return;
    setLoadingLuck(true);

    try {
      const res = await fetch("/api/recipes/random", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) throw new Error();

      // ⚠️ IMPORTANT — adjust if your route is different
      router.push(`/recipes/${data.id}`);
      // if your route is /recipe/[id] then use:
      // router.push(`/recipe/${data.id}`);
    } catch {
      alert("Няма рецепти още 😅");
    } finally {
      setLoadingLuck(false);
    }
  }

  return (
    <div className="flex w-full max-w-2xl items-center gap-2">
      {/* search input */}
      <div className="flex flex-1 items-center rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full outline-none text-sm text-gray-900 placeholder:text-gray-400"
          placeholder={placeholder}
        />

        {hasValue && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="ml-2 rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-100"
            title="Clear"
          >
            ✕
          </button>
        )}
      </div>

      {/* search button */}
      <button
        type="button"
        className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-orange-600"
        title="Search happens while you type"
      >
        Потърси
      </button>

      {/* 🎲 LUCK BUTTON */}
      <button
        type="button"
        onClick={goRandom}
        disabled={loadingLuck}
        className="rounded-lg bg-purple-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-600 disabled:opacity-60"
        title="Случайна рецепта"
      >
        {loadingLuck ? "..." : "Късмет"}
      </button>
    </div>
  );
}