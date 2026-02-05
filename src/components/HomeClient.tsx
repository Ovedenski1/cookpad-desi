"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { SearchBar } from "@/components/SearchBar";
import { RecipeCard } from "@/components/RecipeCard";
import { categoryLabel } from "@/lib/categories";

export type RecipeRow = {
  id: string;
  name: string;
  time_minutes: number;
  image_url: string | null;
  categories: string[];
  vegan: boolean;
  vegetarian: boolean;
  halal: boolean;
  gluten_free: boolean;
};

export function HomeClient({ recipes }: { recipes: RecipeRow[] }) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  function onToggleCategory(key: string) {
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  }

  function onClearAll() {
    setSelectedCategories([]);
    setSearchText("");
  }

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    return recipes.filter((r) => {
      const cats = Array.isArray(r.categories) ? r.categories : [];

      const catOk =
        selectedCategories.length === 0 ||
        selectedCategories.every((k) => cats.includes(k));

      const nameOk = !q || (r.name || "").toLowerCase().includes(q);

      return catOk && nameOk;
    });
  }, [recipes, selectedCategories, searchText]);

  const title = useMemo(() => {
    const q = searchText.trim();
    if (selectedCategories.length === 0 && !q) return "Най-нови рецепти";

    const parts: string[] = [];
    if (q) parts.push(`Търсене: ${q}`);
    if (selectedCategories.length > 0) {
      parts.push(`Филтър: ${selectedCategories.map(categoryLabel).join(", ")}`);
    }
    return parts.join(" • ");
  }, [selectedCategories, searchText]);

  const hasAnyFilter =
    selectedCategories.length > 0 || searchText.trim().length > 0;

  return (
    // ✅ page wrapper can stay neutral
    <div className="h-screen bg-white overflow-hidden flex flex-col">
      <div className="flex flex-1 min-h-0 overflow-x-hidden">
        {/* Sidebar (white) */}
        <div className="hidden lg:block w-64 shrink-0 border-r bg-white">
          <div className="h-full overflow-y-auto overflow-x-hidden">
            <Sidebar
              selectedCategories={selectedCategories}
              onToggleCategory={onToggleCategory}
              onClear={() => setSelectedCategories([])}
              variant="desktop"
            />
          </div>
        </div>

        {/* ✅ Main column (ONLY this side is #F5F5F5) */}
        <div className="flex-1 min-h-0 min-w-0 flex flex-col overflow-x-hidden bg-[#F5F5F5]">
          <div className="shrink-0 p-4 md:p-6 bg-[#F5F5F5]">
            <TopBar />
          </div>

          {/* LOGO + SEARCH pinned */}
          <div className="shrink-0 px-4 md:px-6 pb-4 bg-[#F5F5F5] overflow-x-hidden">
            <div className="flex justify-center pt-4">
              <div className="text-center w-full max-w-2xl">
                <div className="flex justify-center mb-4">
                  <Image
                    src="/logo.png"
                    alt="Desi's Kitchen"
                    width={450}
                    height={200}
                    priority
                    className="h-auto w-auto max-w-[280px] md:max-w-[400px] object-contain"
                  />
                </div>

                <SearchBar
                  value={searchText}
                  onChange={setSearchText}
                  placeholder="Потърси рецепта..."
                />
              </div>
            </div>

            {/* Title row pinned */}
            <div className="mt-6 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden rounded-md border border-orange-200 bg-white px-3 py-1.5 text-sm text-orange-700"
                >
                  Филтри
                  {selectedCategories.length > 0
                    ? ` (${selectedCategories.length})`
                    : ""}
                </button>

                {hasAnyFilter && (
                  <button
                    onClick={onClearAll}
                    className="hidden lg:block text-sm text-orange-600 hover:underline"
                  >
                    Изчисти
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ONLY recipes scroll */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 md:px-6 pb-0 flex flex-col bg-[#F5F5F5]">
            <div className="flex-1">
              <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4">
                {filtered.map((r) => (
                  <RecipeCard
                    key={r.id}
                    recipe={{
                      id: r.id,
                      name: r.name,
                      time_minutes: r.time_minutes,
                      vegan: r.vegan,
                      vegetarian: r.vegetarian,
                      halal: r.halal,
                      gluten_free: r.gluten_free,
                    }}
                    imagePublicUrl={r.image_url}
                  />
                ))}
              </div>
            </div>

            {/* Bottom decorative image */}
            <div className="-mx-4 md:-mx-6 mt-auto pt-10">
              <Image
                src="/footer.png"
                alt="Decorative vegetables"
                width={2400}
                height={220}
                className="w-full max-w-[2200px] mx-auto h-auto object-contain block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE/TABLET FILTER OVERLAY */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute inset-0 bg-white flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-lg">Филтри</h3>

              <div className="flex items-center gap-3">
                {hasAnyFilter && (
                  <button
                    onClick={onClearAll}
                    className="text-sm text-orange-600 hover:underline"
                  >
                    Изчисти
                  </button>
                )}

                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-md border px-3 py-1.5 text-sm"
                >
                  Затвори
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <Sidebar
                selectedCategories={selectedCategories}
                onToggleCategory={onToggleCategory}
                onClear={() => setSelectedCategories([])}
                variant="mobile"
              />
            </div>

            <div className="p-4 border-t">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-md bg-orange-600 px-3 py-2 text-sm text-white"
              >
                Готово
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}