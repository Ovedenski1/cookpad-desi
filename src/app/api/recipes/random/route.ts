import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  // ✅ simplest + works everywhere: pick random row with a random offset
  const { count, error: countErr } = await supabase
    .from("recipes")
    .select("id", { count: "exact", head: true });

  if (countErr || !count || count < 1) {
    return NextResponse.json({ error: "No recipes found" }, { status: 404 });
  }

  const offset = Math.floor(Math.random() * count);

  const { data, error } = await supabase
    .from("recipes")
    .select("id")
    .range(offset, offset)
    .maybeSingle();

  if (error || !data?.id) {
    return NextResponse.json({ error: "No recipe found" }, { status: 404 });
  }

  return NextResponse.json({ id: data.id });
}