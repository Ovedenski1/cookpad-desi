import { createSupabaseServerClient } from "@/lib/supabase/server";
import { HomeClient } from "@/components/HomeClient";

export default async function Home() {
  const supabase = await createSupabaseServerClient();

  const { data: recipes, error } = await supabase
    .from("recipes")
    .select(
      "id,name,time_minutes,image_path,categories,vegan,vegetarian,halal,gluten_free"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Error loading recipes: {error.message}
      </div>
    );
  }

  const items =
    recipes?.map((r: any) => {
      const image_url = r.image_path
        ? supabase.storage
            .from("recipe-images")
            .getPublicUrl(r.image_path).data.publicUrl
        : null;

      return {
        id: r.id,
        name: r.name,
        time_minutes: r.time_minutes,
        image_url,
        categories: Array.isArray(r.categories) ? r.categories : [],
        vegan: !!r.vegan,
        vegetarian: !!r.vegetarian,
        halal: !!r.halal,
        gluten_free: !!r.gluten_free,
      };
    }) ?? [];

  return <HomeClient recipes={items} />;
  
}

