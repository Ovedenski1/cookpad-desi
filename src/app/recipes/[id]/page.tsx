import Link from "next/link";
import { supabasePublic } from "@/lib/supabase/public";
import { RecipeDetailsClient } from "@/components/RecipeDetailsClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function RecipePage({ params }: PageProps) {
  const { id } = await params;

  if (!id || typeof id !== "string") {
    return (
      <div className="p-6 text-gray-900">
        <Link href="/" className="text-orange-600 hover:underline">
          ← Назад
        </Link>
        <div className="mt-4 text-red-600">Липсва id в URL.</div>
      </div>
    );
  }

  const { data: recipe, error } = await supabasePublic
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="p-6 text-gray-900">
        <Link href="/" className="text-orange-600 hover:underline">
          ← Назад
        </Link>
        <div className="mt-4 text-red-600">Грешка: {error.message}</div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="p-6 text-gray-900">
        <Link href="/" className="text-orange-600 hover:underline">
          ← Назад
        </Link>
        <div className="mt-4 text-red-600">Рецептата не е намерена.</div>
      </div>
    );
  }

  const heroImageUrl = recipe.image_path
    ? supabasePublic.storage.from("recipe-images").getPublicUrl(recipe.image_path).data.publicUrl
    : null;

  return <RecipeDetailsClient recipe={recipe} heroImageUrl={heroImageUrl} />;
}
