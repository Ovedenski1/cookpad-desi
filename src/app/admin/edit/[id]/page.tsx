import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EditRecipeForm } from "@/components/EditRecipeForm";

export default async function EditRecipePage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params; // ✅ IMPORTANT (params is a Promise)

  if (!id || typeof id !== "string") {
    return <div className="p-6 text-red-600">Recipe not found</div>;
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) redirect("/admin/login");

  const { data: recipe, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !recipe) {
    return <div className="p-6 text-red-600">Recipe not found</div>;
  }

  return <EditRecipeForm recipe={recipe} />;
}
