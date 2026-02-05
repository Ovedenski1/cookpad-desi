import Link from "next/link";

type Recipe = {
  id: string;
  name: string;
  time_minutes: number;

  vegan: boolean;
  vegetarian: boolean;
  halal: boolean;
  gluten_free: boolean;
};

function formatMinutesBg(total: number): string {
  const t = Math.max(0, Number(total) || 0);
  const h = Math.floor(t / 60);
  const m = t % 60;
  if (h <= 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

export function RecipeCard({
  recipe,
  imagePublicUrl,
}: {
  recipe: Recipe;
  imagePublicUrl: string | null;
}) {
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="group overflow-hidden rounded-xl border bg-white hover:shadow-sm transition"
    >
      <div className="relative h-40 w-full bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {imagePublicUrl ? (
          <img
            src={imagePublicUrl}
            alt={recipe.name}
            className="h-full w-full object-cover group-hover:scale-[1.01] transition"
          />
        ) : (
          <div className="h-full w-full" />
        )}
      </div>

      <div className="p-3">
        <div className="font-medium">{recipe.name}</div>
        <div className="text-sm text-gray-600 mt-1">⏱ {formatMinutesBg(recipe.time_minutes)}</div>

        <div className="mt-2 flex flex-wrap gap-1 text-xs">
          {recipe.vegan && <span className="rounded bg-green-100 px-2 py-1">Веган</span>}
          {recipe.vegetarian && (
            <span className="rounded bg-emerald-100 px-2 py-1">Вегетарианско</span>
          )}
          {recipe.halal && <span className="rounded bg-blue-100 px-2 py-1">Халал</span>}
          {recipe.gluten_free && (
            <span className="rounded bg-yellow-100 px-2 py-1">Без глутен</span>
          )}
        </div>
      </div>
    </Link>
  );
}