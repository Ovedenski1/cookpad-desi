import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminListClient } from "@/components/AdminListClient";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";

export default async function AdminDashboard() {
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

  const { data: recipes, error } = await supabase
    .from("recipes")
    .select("id,name,created_at,image_path")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] p-6 text-gray-900">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            Грешка: {error.message}
          </div>
        </div>
      </div>
    );
  }

  const items =
    recipes?.map((r) => {
      const image_url = r.image_path
        ? supabase.storage.from("recipe-images").getPublicUrl(r.image_path).data
            .publicUrl
        : null;

      return {
        id: r.id,
        name: r.name,
        created_at: r.created_at,
        image_url,
      };
    }) ?? [];

  return (
    <div className="min-h-screen bg-[#F5F5F5] px-3 py-4 sm:p-6 text-gray-900">
      <div className="mx-auto max-w-5xl">

        {/* TOP ROW: TITLE + LOGOUT */}
        <div className="flex items-center w-full">
  <h1 className="text-2xl font-semibold text-gray-900">Админ панел</h1>

  {/* pushes logout to far right */}
  <div className="ml-auto">
    <AdminLogoutButton />
  </div>
</div>

        {/* SECOND ROW: OTHER BUTTONS */}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/"
            className="flex-1 sm:flex-none text-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50 transition"
          >
            Обратно към сайта
          </Link>

          <Link
            href="/admin/new"
            className="flex-1 sm:flex-none text-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-orange-600 transition"
          >
            Добави рецепта
          </Link>
        </div>

        {/* List */}
        <div className="mt-6 rounded-2xl border bg-white p-3 sm:p-4 shadow-sm">
          <AdminListClient recipes={items} />
        </div>
      </div>
    </div>
  );
}