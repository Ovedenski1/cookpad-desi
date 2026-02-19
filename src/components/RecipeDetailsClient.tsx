"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { supabasePublic } from "@/lib/supabase/public";
import { Refrigerator, CookingPot, Printer, Share2 } from "lucide-react";

type Step = {
  text: string;
  // NEW (multiple images)
  image_paths?: string[] | null;

  // OLD (backward compatibility)
  image_path?: string | null;
};

function getPublicUrl(path?: string | null) {
  if (!path) return null;
  return supabasePublic.storage.from("recipe-images").getPublicUrl(path).data.publicUrl;
}

function parseIngredientsLines(raw: string | null | undefined) {
  const text = (raw || "").trim();
  if (!text) return [];

  // each line: "банани - 1 бр - 0.25 €" OR "Rice - 1 cup"
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line
        .split(" - ")
        .map((p) => p.trim())
        .filter(Boolean);
      return {
        name: parts[0] || line,
        qty: parts[1] || "",
        extra: parts[2] || "",
      };
    });
}

function IconTip() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path
        d="M12 2a7 7 0 0 0-4 12c.6.5 1 1.2 1 2v1h6v-1c0-.8.4-1.5 1-2a7 7 0 0 0-4-12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function formatMinutesBg(total: any): string {
  const t = Math.max(0, Number(total) || 0);
  const h = Math.floor(t / 60);
  const m = t % 60;
  if (h <= 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

export function RecipeDetailsClient({
  recipe,
  heroImageUrl,
}: {
  recipe: any;
  heroImageUrl: string | null;
}) {
  const [openImg, setOpenImg] = useState<string | null>(null);

  const ingredientsRows = useMemo(
    () => parseIngredientsLines(recipe?.ingredients),
    [recipe?.ingredients]
  );

  const steps: Step[] = useMemo(() => {
    const s = recipe?.steps;
    if (Array.isArray(s)) {
      return s
        .map((x: any) => ({
          text: String(x?.text || "").trim(),

          // NEW (multiple)
          image_paths: Array.isArray(x?.image_paths) ? x.image_paths : null,

          // OLD (single)
          image_path: x?.image_path ?? null,
        }))
        .filter((x: Step) => x.text.length > 0);
    }
    return [];
  }, [recipe?.steps]);

  // Build view model: each step => list of public URLs
  const stepView = useMemo(() => {
    return steps.map((st) => {
      const pathsFromNew = Array.isArray(st.image_paths) ? st.image_paths.filter(Boolean) : [];

      const pathsFromOld = st.image_path ? [st.image_path] : [];

      // Prefer new array, fallback to old single
      const finalPaths = pathsFromNew.length > 0 ? pathsFromNew : pathsFromOld;

      const image_urls = finalPaths.map((p) => getPublicUrl(p)).filter(Boolean) as string[];

      return {
        ...st,
        image_urls,
      };
    });
  }, [steps]);

  const tipsText = String(recipe?.tips || "").trim();

  // ✅ PRINT
  function onPrint() {
    if (typeof window === "undefined") return;
    window.print();
  }

  // ✅ SHARE (Web Share API + clipboard fallback)
  async function onShare() {
    if (typeof window === "undefined") return;

    const title = recipe?.name ? String(recipe.name) : "Рецепта";
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: title,
          url,
        });
        return;
      }
    } catch {
      // user cancelled or share failed -> fallback to clipboard below
    }

    try {
      await navigator.clipboard.writeText(url);
      // optional tiny feedback without changing UI structure:
      // alert("Линкът е копиран!");
      alert("Линкът е копиран!");
    } catch {
      // last-resort fallback
      window.prompt("Копирай линка:", url);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-gray-900">
      <div className="mx-auto max-w-4xl p-6">
        <Link href="/" className="text-orange-600 hover:underline">
          ← Назад
        </Link>

        <div className="mt-4 rounded-xl border bg-white overflow-hidden">
          {heroImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroImageUrl} alt={recipe.name} className="w-full h-80 object-cover" />
          )}

          <div className="p-6">
            <h1 className="text-3xl font-semibold">{recipe.name}</h1>

            {/* ✅ time + tags + buttons (same row) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-sm text-gray-600">
                  ⏱ {formatMinutesBg(recipe?.time_minutes)}
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {recipe.vegan && <span className="rounded bg-green-100 px-2 py-1">Веган</span>}
                  {recipe.vegetarian && (
                    <span className="rounded bg-emerald-100 px-2 py-1">Вегетарианско</span>
                  )}
                  {recipe.gluten_free && (
                    <span className="rounded bg-yellow-100 px-2 py-1">Без глутен</span>
                  )}
                </div>
              </div>

              {/* ✅ buttons where you want them (under image, same row) */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrint}
                  className="inline-flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm hover:bg-gray-50"
                >
                  <Printer size={18} strokeWidth={1.8} />
                  Принтирай
                </button>
                <button
                  type="button"
                  onClick={onShare}
                  className="inline-flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm hover:bg-gray-50"
                >
                  <Share2 size={18} strokeWidth={1.8} />
                  Сподели
                </button>
              </div>
            </div>

            {/* INGREDIENTS */}
            <div className="mt-10">
              <div className="flex items-center gap-3 text-xl font-semibold tracking-wide">
                <Refrigerator size={26} strokeWidth={1.8} />
                <span>Продукти</span>
              </div>

              {ingredientsRows.length > 0 ? (
                <div className="mt-4 border-y border-gray-200">
                  <table className="w-full text-sm">
                    <tbody>
                      {ingredientsRows.map((r, idx) => (
                        <tr key={idx} className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}>
                          <td className="px-4 py-3 font-medium">{r.name}</td>
                          <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">
                            {[r.qty, r.extra].filter(Boolean).join(" · ")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-4 text-sm text-gray-600">Няма въведени продукти.</div>
              )}
            </div>

            {/* INSTRUCTIONS */}
            <div className="mt-12">
              <div className="flex items-center gap-3 text-xl font-semibold tracking-wide">
                <CookingPot size={26} strokeWidth={1.8} />
                <span>Инструкции</span>
              </div>

              {stepView.length > 0 ? (
                <div className="mt-5 space-y-6">
                  {stepView.map((st, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="shrink-0">
                        <div className="h-10 w-10 rounded-md bg-orange-500 text-white flex items-center justify-center font-semibold">
                          {i + 1}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-800 whitespace-pre-wrap">{st.text}</div>

                        {/* ✅ multiple images */}
                        {st.image_urls?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {st.image_urls.map((url, imgIdx) => (
                              <button
                                key={`${i}-${imgIdx}`}
                                type="button"
                                onClick={() => setOpenImg(url)}
                                className="inline-flex"
                                title="Отвори снимка"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={url}
                                  alt={`Step ${i + 1} - ${imgIdx + 1}`}
                                  className="h-20 w-28 rounded-md object-cover border hover:opacity-95 transition"
                                  loading="lazy"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 text-sm text-gray-600">Няма добавени инструкции.</div>
              )}
            </div>

            {/* TIPS / NOTES */}
            {tipsText && (
              <div className="mt-10 rounded-lg border bg-gray-50 p-4">
                <div className="flex items-center gap-2 font-semibold">
                  <IconTip />
                  <span>Съвет / Бележка</span>
                </div>
                <div className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{tipsText}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {openImg && (
        <div className="fixed inset-0 z-50">
          {/* click outside to close */}
          <button
            type="button"
            aria-label="Затвори"
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpenImg(null)}
          />

          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="relative max-w-5xl w-full">
              {/* X on the image */}
              <button
                type="button"
                onClick={() => setOpenImg(null)}
                aria-label="Затвори"
                className="absolute right-3 top-3 z-10 
             h-10 w-10 flex items-center justify-center
             rounded-full bg-black/60 text-white 
             hover:bg-black/80 transition"
              >
                ✕
              </button>

              {/* image only, no white bar */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={openImg}
                alt="Снимка"
                className="w-full max-h-[85vh] object-contain rounded-xl bg-black"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}