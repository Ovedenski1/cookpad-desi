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

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
            } catch {}
          },
        },
      }
    );

    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { data: adminRow, error: adminErr } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminErr) return NextResponse.json({ error: `Admin check failed: ${adminErr.message}` }, { status: 400 });
    if (!adminRow) return NextResponse.json({ error: "Not an admin" }, { status: 403 });

    const formData = await req.formData();

    const name = String(formData.get("name") || "").trim();
    const time_minutes = Number(formData.get("time_minutes") || 0);
    const ingredients = String(formData.get("ingredients") || "").trim();
    const description = ""; // removed fallback usage
    const tips = String(formData.get("tips") || "").trim();

    if (!name || !ingredients) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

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

    // hero image upload
    const file = formData.get("image") as File | null;
    let image_path: string | null = null;

    if (file && file.size > 0) {
      image_path = await uploadImage(supabase, file, "recipes");
    }

    // steps meta
    const stepsMetaRaw = String(formData.get("steps_meta") || "[]");
    const stepsMeta = safeJson<Array<{ text: string; existing_paths: string[] }>>(stepsMetaRaw, []);

    const steps: Array<{ text: string; image_paths: string[] }> = [];

    for (let i = 0; i < stepsMeta.length; i++) {
      const text = String(stepsMeta[i]?.text || "").trim();
      if (!text) continue;

      const uploaded: string[] = [];
      const files = formData.getAll(`step_images_${i}`) as File[];

      for (const f of files) {
        if (f && (f as any).size > 0) {
          uploaded.push(await uploadImage(supabase, f, "recipe-steps"));
        }
      }

      steps.push({ text, image_paths: uploaded });
    }

    const { error: insErr } = await supabase.from("recipes").insert({
      name,
      time_minutes,
      ingredients,
      description,
      tips: tips || null,
      steps: steps.length > 0 ? steps : null,
      image_path,
      categories: categoriesSynced,
      vegan,
      vegetarian,
      gluten_free,
    });

    if (insErr) {
      return NextResponse.json({ error: `Insert failed: ${insErr.message}` }, { status: 400 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 });
  }
}
