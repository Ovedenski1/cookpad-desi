"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type R = {
  id: string;
  name: string;
  created_at: string;
  image_url: string | null;
};

function formatDate(s: string) {
  try {
    return (
      new Date(s).toLocaleDateString() + " " + new Date(s).toLocaleTimeString()
    );
  } catch {
    return s;
  }
}

export function AdminListClient({ recipes }: { recipes: R[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return recipes;
    return recipes.filter((r) => r.name.toLowerCase().includes(s));
  }, [q, recipes]);

  async function deleteRecipe(r: R) {
    const ok = window.confirm(
      `Сигурни ли сте, че искате да изтриете рецептата „${r.name}“?\nТова действие е необратимо.`
    );
    if (!ok) return;

    try {
      const res = await fetch(`/api/recipes/${r.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data?.error || "Грешка при изтриване");
        return;
      }

      window.location.reload();
    } catch {
      alert("Сървърна грешка");
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Търси рецепта"
          className="w-full rounded border px-3 py-2 text-sm"
        />
        <div className="text-sm text-gray-600 whitespace-nowrap text-right sm:text-left">
          {filtered.length} / {recipes.length}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border bg-white overflow-hidden hover:shadow-md transition"
          >
            <div className="aspect-[4/3] bg-gray-100">
              {r.image_url ? (
                <img
                  src={r.image_url}
                  alt={r.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-gray-500">
                  No image
                </div>
              )}
            </div>

            <div className="p-3">
              <div className="font-medium text-gray-900 truncate">{r.name}</div>
              <div className="mt-1 text-[11px] text-gray-500 truncate">
                {formatDate(r.created_at)}
              </div>

              {/* FIXED BUTTON WIDTH */}
              <div className="mt-3 flex items-center gap-2">
                <Link
                  href={`/admin/edit/${r.id}`}
                  className="flex-1 text-center rounded border bg-white px-2 py-2 text-sm whitespace-nowrap hover:bg-gray-50"
                >
                  Редактирай
                </Link>

                <button
                  type="button"
                  onClick={() => deleteRecipe(r)}
                  className="flex-1 text-center rounded bg-red-600 px-2 py-2 text-sm text-white whitespace-nowrap hover:bg-red-700"
                >
                  Изтрий
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-10 text-center text-sm text-gray-600">
            No recipes found.
          </div>
        )}
      </div>
    </div>
  );
}