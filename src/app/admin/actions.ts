"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

function toBool(v: FormDataEntryValue | null) {
  return v === "on";
}

export async function createRecipe(formData: FormData): Promise<void> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user) throw new Error("Not authenticated.");

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) throw new Error("Not an admin.");

  const name = String(formData.get("name") || "").trim();
  const time_minutes = Number(formData.get("time_minutes") || 0);
  const ingredients = String(formData.get("ingredients") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const contains_gluten = toBool(formData.get("contains_gluten"));
  const vegan = toBool(formData.get("vegan"));
  const halal = toBool(formData.get("halal"));

  const file = formData.get("image") as File | null;

  if (!name || !ingredients || !description) {
    throw new Error("Missing required fields.");
  }

  let image_path: string | null = null;

  if (file && file.size > 0) {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error("Image too large (max 4MB).");
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";

    const bytes = Buffer.from(await file.arrayBuffer());
    const path = `recipes/${crypto.randomUUID()}.${safeExt}`;

    const { error: upErr } = await supabase.storage
      .from("recipe-images")
      .upload(path, bytes, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (upErr) throw new Error(`Upload failed: ${upErr.message}`);
    image_path = path;
  }

  const { error: insErr } = await supabase.from("recipes").insert({
    name,
    time_minutes,
    ingredients,
    description,
    contains_gluten,
    vegan,
    halal,
    image_path,
  });

  if (insErr) throw new Error(`Insert failed: ${insErr.message}`);

  // ✅ return nothing (void) so <form action={...}> typing is happy
}
