"use client";

import { CATEGORIES, DIETARY_FILTERS, APPLIANCES, MEAL_TYPES } from "@/lib/categories";

type Props = {
  selectedCategories: string[];
  onToggleCategory: (key: string) => void;
  onClear: () => void;
  variant?: "desktop" | "mobile";
};

const MAIN_CATEGORIES = CATEGORIES.filter(
  (c) => !["vegan", "vegetarian", "gluten_free", "halal"].includes(c.key)
);

export function Sidebar({
  selectedCategories,
  onToggleCategory,
  onClear,
  variant = "desktop",
}: Props) {
  const isMobile = variant === "mobile";

  const dietary = DIETARY_FILTERS.filter((f) => f.key !== "halal");
  const appliances = APPLIANCES.filter((f) => f.key !== "halal");
  const mealTypes = MEAL_TYPES.filter((f) => f.key !== "halal");

  return (
    <aside
      className={[
        !isMobile ? "hidden md:flex md:w-64" : "flex w-full",
        "bg-white border-r overflow-x-hidden",
      ].join(" ")}
    >
      <div className="w-full min-w-0 flex flex-col p-3 overflow-x-hidden">
        <div className="flex items-center justify-between mb-2 min-w-0">
          <div className="text-base font-semibold text-gray-900">Категории</div>

          {selectedCategories.length > 0 && (
            <button
              onClick={onClear}
              className="text-xs text-orange-600 hover:underline"
              type="button"
            >
              Изчисти
            </button>
          )}
        </div>

        {/* Categories grid (scrollable) */}
        <div
          className="overflow-y-auto overflow-x-hidden"
          style={{ maxHeight: isMobile ? "50vh" : "500px" }}
        >
          <div className="grid grid-cols-2 gap-2 min-w-0">
            {MAIN_CATEGORIES.map((c) => {
              const active = selectedCategories.includes(c.key);

              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => onToggleCategory(c.key)}
                  title={c.label}
                  className={[
                    "w-full h-16 px-2 py-2 rounded-xl border transition",
                    "flex flex-col items-center justify-center gap-1 text-center",
                    "min-w-0",
                    active
                      ? "bg-orange-100 border-orange-300"
                      : "bg-white border-gray-200",
                  ].join(" ")}
                >
                  <span className="text-lg shrink-0">{c.icon}</span>
                  <span className="text-[11px] font-medium text-gray-900 leading-tight break-words w-full px-1 min-w-0">
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dietary filters */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm font-semibold text-gray-900 mb-2">
            Диетични филтри
          </div>
          <div className="space-y-2">
            {dietary.map((filter) => {
              const active = selectedCategories.includes(filter.key);

              return (
                <label
                  key={filter.key}
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded min-w-0"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleCategory(filter.key)}
                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-base">{filter.icon}</span>
                  <span className="text-sm text-gray-900 min-w-0">
                    {filter.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Appliance filters */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm font-semibold text-gray-900 mb-2">Уреди</div>
          <div className="space-y-2">
            {appliances.map((filter) => {
              const active = selectedCategories.includes(filter.key);

              return (
                <label
                  key={filter.key}
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded min-w-0"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleCategory(filter.key)}
                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-base">{filter.icon}</span>
                  <span className="text-sm text-gray-900 min-w-0">
                    {filter.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* ✅ Meal Types (below appliances) */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm font-semibold text-gray-900 mb-2">
            Хранене
          </div>
          <div className="space-y-2">
            {mealTypes.map((filter) => {
              const active = selectedCategories.includes(filter.key);

              return (
                <label
                  key={filter.key}
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-50  rounded min-w-0"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => onToggleCategory(filter.key)}
                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-base">{filter.icon}</span>
                  <span className="text-sm text-gray-900 min-w-0">
                    {filter.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        
      </div>
    </aside>
  );
}
