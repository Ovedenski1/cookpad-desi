import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const runtime = "nodejs";

function toBool(v: FormDataEntryValue | null) {
  return v === "on" || v === "true";
}
function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}
function safeJson<T>(s: string, fallback: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

async function uploadImage(supabase: any, file: File, folder: string) {
  if (file.size > 4 * 1024 * 1024) throw new Error("Image too large (max 4MB)");

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const bytes = Buffer.from(await file.arrayBuffer());
  const path = `${folder}/${crypto.randomUUID()}.${safeExt}`;

  const { error: upErr } = await supabase.storage
    .from("recipe-images")
    .upload(path, bytes, { contentType: file.type || "image/jpeg" });

  if (upErr) throw new Error(`Upload failed: ${upErr.message}`);
  return path;
}

function createSupabaseFromCookies(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (c) =>
          c.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );
}

export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createSupabaseFromCookies(cookieStore);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { data: adminRow } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!adminRow) return NextResponse.json({ error: "Not admin" }, { status: 403 });

    const formData = await req.formData();
    const id = String(formData.get("id"));

    const categoriesRaw = formData.getAll("categories").map((x) => String(x));
    const categories = uniq(categoriesRaw);

    const vegan = toBool(formData.get("vegan"));
    const vegetarian = toBool(formData.get("vegetarian"));
    const gluten_free = toBool(formData.get("gluten_free"));

    const categoriesSynced = uniq([
      ...categories,
      ...(vegan ? ["vegan"] : []),
      ...(vegetarian ? ["vegetarian"] : []),
      ...(gluten_free ? ["gluten_free"] : []),
    ]);

    // optional new hero image
    const file = formData.get("image") as File | null;
    let image_path: string | undefined = undefined;

    if (file && file.size > 0) {
      image_path = await uploadImage(supabase, file, "recipes");
    }

    // steps meta includes existing_paths that must be preserved
    const stepsMetaRaw = String(formData.get("steps_meta") || "[]");
    const stepsMeta = safeJson<Array<{ text: string; existing_paths: string[] }>>(stepsMetaRaw, []);

    const steps: Array<{ text: string; image_paths: string[] }> = [];

    for (let i = 0; i < stepsMeta.length; i++) {
      const text = String(stepsMeta[i]?.text || "").trim();
      if (!text) continue;

      const keep = Array.isArray(stepsMeta[i]?.existing_paths) ? stepsMeta[i].existing_paths : [];
      const uploaded: string[] = [];

      const files = formData.getAll(`step_images_${i}`) as File[];
      for (const f of files) {
        if (f && (f as any).size > 0) {
          uploaded.push(await uploadImage(supabase, f, "recipe-steps"));
        }
      }

      // ✅ keep old + add new
      steps.push({ text, image_paths: [...keep, ...uploaded] });
    }

    const update: any = {
      name: String(formData.get("name") || "").trim(),
      time_minutes: Number(formData.get("time_minutes") || 0),
      ingredients: String(formData.get("ingredients") || "").trim(),
      description: "",
      tips: String(formData.get("tips") || "").trim() || null,
      steps: steps.length > 0 ? steps : null,
      categories: categoriesSynced,
      vegan,
      vegetarian,
      gluten_free,
    };

    if (typeof image_path !== "undefined") {
      update.image_path = image_path;
    }

    const { error } = await supabase.from("recipes").update(update).eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  ctx: { params: { id?: string } | Promise<{ id?: string }> }
) {
  try {
    const cookieStore = await cookies();
    const supabase = createSupabaseFromCookies(cookieStore);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { data: adminRow } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!adminRow) return NextResponse.json({ error: "Not admin" }, { status: 403 });

    // ✅ id from params (sync or promise), fallback to URL parsing
    const p = await Promise.resolve(ctx.params as any);
    let id: string | undefined = p?.id;

    if (!id) {
      const url = new URL(req.url);
      const parts = url.pathname.split("/").filter(Boolean); // ["api","recipes","<id>"]
      id = parts[2];
    }

    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    // delete hero image (best effort)
    const { data: recipe } = await supabase
      .from("recipes")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();

    if (recipe?.image_path) {
      await supabase.storage.from("recipe-images").remove([recipe.image_path]);
    }

    const { error } = await supabase.from("recipes").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 });
  }
}