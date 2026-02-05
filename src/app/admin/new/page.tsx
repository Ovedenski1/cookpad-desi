"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useMemo, useEffect } from "react";
import { CATEGORIES, APPLIANCES, MEAL_TYPES } from "@/lib/categories";

type StepDraft = { text: string; newFiles: File[] };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function splitMinutes(total: number) {
  const t = Math.max(0, Number(total) || 0);
  const h = clamp(Math.floor(t / 60), 0, 99);
  const m = clamp(t % 60, 0, 59);
  return { h, m };
}

function TimeDropdown({
  initialMinutes,
  onMinutesChange,
  name,
}: {
  initialMinutes: number;
  onMinutesChange: (mins: number) => void;
  name: string;
}) {
  const { h: initH, m: initM } = splitMinutes(initialMinutes);

  const [hh, setHh] = useState<number>(initH);
  const [mm, setMm] = useState<number>(initM);

  const hoursOptions = useMemo(
    () =>
      Array.from({ length: 100 }, (_, i) => ({
        value: i,
        label: String(i).padStart(2, "0"),
      })),
    []
  );

  const minsOptions = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        value: i,
        label: String(i).padStart(2, "0"),
      })),
    []
  );

  const totalMinutes = hh * 60 + mm;

  useEffect(() => {
    onMinutesChange(totalMinutes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalMinutes]);

  return (
    <div className="mt-1 flex items-center gap-2">
      <select
        value={hh}
        onChange={(e) => setHh(clamp(Number(e.target.value), 0, 99))}
        className="w-28 rounded border px-3 py-2 text-sm bg-white"
      >
        {hoursOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <span className="text-lg font-semibold select-none">:</span>

      <select
        value={mm}
        onChange={(e) => setMm(clamp(Number(e.target.value), 0, 59))}
        className="w-28 rounded border px-3 py-2 text-sm bg-white"
      >
        {minsOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <input type="hidden" name={name} value={String(totalMinutes)} />
    </div>
  );
}

export default function AdminNewRecipe() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [steps, setSteps] = useState<StepDraft[]>([]);
  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const [heroPreview, setHeroPreview] = useState<string | null>(null);

  const [heroFile, setHeroFile] = useState<File | null>(null);

  const [timeMinutes, setTimeMinutes] = useState<number>(30);

  function addStep() {
    setSteps((p) => [...p, { text: "", newFiles: [] }]);
  }
  function removeStep(idx: number) {
    setSteps((p) => p.filter((_, i) => i !== idx));
  }
  function updateStepText(idx: number, text: string) {
    setSteps((p) => p.map((s, i) => (i === idx ? { ...s, text } : s)));
  }
  function addStepFiles(idx: number, files: File[]) {
    if (!files.length) return;
    setSteps((p) =>
      p.map((s, i) => (i === idx ? { ...s, newFiles: [...s.newFiles, ...files] } : s))
    );
  }
  function removeNewStepImage(idx: number, fileIndex: number) {
    setSteps((p) =>
      p.map((s, i) =>
        i === idx ? { ...s, newFiles: s.newFiles.filter((_, fi) => fi !== fileIndex) } : s
      )
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    formData.set("description", "");
    formData.set("time_minutes", String(timeMinutes));

    if (heroFile) {
      formData.set("image", heroFile);
    }

    const cleaned = steps
      .map((s) => ({ text: s.text.trim(), existing_paths: [] as string[] }))
      .filter((s) => s.text.length > 0);

    formData.set("steps_meta", JSON.stringify(cleaned));

    let cleanedIdx = 0;
    for (let i = 0; i < steps.length; i++) {
      const t = steps[i].text.trim();
      if (!t) continue;

      for (const f of steps[i].newFiles) {
        formData.append(`step_images_${cleanedIdx}`, f);
      }
      cleanedIdx++;
    }

    try {
      const res = await fetch("/api/recipes", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) setMessage(data.error || "Грешка при качване");
      else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setMessage("❌ Няма връзка със сървъра.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-6 text-gray-900">
      <div className="mx-auto max-w-3xl rounded-xl border bg-white p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Добави рецепта</h1>
          <button
            onClick={() => router.push("/admin")}
            className="rounded border bg-white px-3 py-2 text-sm hover:bg-gray-50"
          >
            ← Назад към админ
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          {/* HERO IMAGE as button + preview */}
          <div>
            <label className="block text-sm font-medium">Снимка</label>

            <div className="mt-2 flex items-center gap-3">
              {heroPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={heroPreview}
                  alt="Преглед"
                  className="h-16 w-24 rounded-md object-cover border"
                />
              ) : (
                <div className="h-16 w-24 rounded-md border bg-gray-50 flex items-center justify-center text-xs text-gray-500">
                  Няма снимка
                </div>
              )}

              <button
                type="button"
                onClick={() => heroInputRef.current?.click()}
                className="rounded border px-3 py-2 text-sm hover:bg-gray-50"
              >
                {heroPreview ? "Смени снимка" : "Добави снимка"}
              </button>
            </div>

            <input
              ref={heroInputRef}
              name="image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const inputEl = e.currentTarget; // ✅ capture before await
                const raw = inputEl.files?.[0] || null;

                if (!raw) {
                  setHeroFile(null);
                  setHeroPreview(null);
                  inputEl.value = "";
                  return;
                }

                const compressed = await compressImageFile(raw, {
                  maxSize: 1600,
                  quality: 0.75,
                  mimeType: "image/webp",
                });

                setHeroFile(compressed);
                setHeroPreview(URL.createObjectURL(compressed));
                inputEl.value = "";
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Име</label>
            <input name="name" className="mt-1 w-full rounded border px-3 py-2 text-sm" required />
          </div>

          {/* TIME */}
          <div>
            <label className="block text-sm font-medium">Време</label>
            <TimeDropdown
              initialMinutes={timeMinutes}
              onMinutesChange={(m) => setTimeMinutes(m)}
              name="time_minutes"
            />
          </div>

          {/* TAGS */}
          <div>
            <div className="text-sm font-medium mb-2">Тагове</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input name="vegan" type="checkbox" />
                Веган
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input name="vegetarian" type="checkbox" />
                Вегетарианско
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input name="gluten_free" type="checkbox" />
                Без глутен
              </label>
            </div>
          </div>

          {/* CATEGORIES */}
          <div>
            <div className="text-sm font-medium mb-2">Категории (може повече от една)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-sm rounded border px-2 py-2"
                >
                  <input type="checkbox" name="categories" value={c.key} />
                  <span>{c.icon}</span>
                  <span className="leading-tight">{c.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* APPLIANCES */}
          <div>
            <div className="text-sm font-medium mb-2">Уреди</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {APPLIANCES.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-sm rounded border px-2 py-2"
                >
                  <input type="checkbox" name="categories" value={c.key} />
                  <span>{c.icon}</span>
                  <span className="leading-tight">{c.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* MEAL TYPES */}
          <div>
            <div className="text-sm font-medium mb-2">Хранене</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MEAL_TYPES.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-sm rounded border px-2 py-2"
                >
                  <input type="checkbox" name="categories" value={c.key} />
                  <span>{c.icon}</span>
                  <span className="leading-tight">{c.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Съставки</label>
            <textarea
              name="ingredients"
              rows={6}
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              required
            />
            <div className="mt-1 text-xs text-gray-500">
              По един продукт на ред. Пример: „банани - 1 бр - 0.25 €“.
            </div>
          </div>

          {/* STEPS */}
          <div className="rounded-lg border p-4">
            <div className="text-sm font-medium">Начин на приготвяне (стъпки)</div>

            <div className="mt-4 space-y-4">
              {steps.map((s, idx) => (
                <div key={idx} className="border-b last:border-b-0 pb-4 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-md bg-orange-500 text-white flex items-center justify-center font-semibold shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-sm font-medium">Стъпка {idx + 1}</div>
                        <div className="text-xs text-gray-500">
                          Опиши какво се прави на тази стъпка.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeStep(idx)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Премахни
                    </button>
                  </div>

                  <textarea
                    value={s.text}
                    onChange={(e) => updateStepText(idx, e.target.value)}
                    rows={3}
                    className="mt-3 w-full rounded border px-3 py-2 text-sm"
                    placeholder="Опиши стъпката..."
                  />

                  {s.newFiles.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-medium text-gray-600 mb-2">Снимки</div>
                      <div className="flex flex-wrap gap-2">
                        {s.newFiles.map((f, fi) => {
                          const url = URL.createObjectURL(f);
                          return (
                            <div key={`${f.name}-${fi}`} className="relative">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt="Снимка"
                                className="h-14 w-20 rounded-md object-cover border"
                              />
                              <button
                                type="button"
                                onClick={() => removeNewStepImage(idx, fi)}
                                className="absolute -top-2 -right-2 rounded-full bg-white border px-2 py-0.5 text-xs hover:bg-gray-50"
                                title="Премахни снимката"
                              >
                                ✕
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-3">
                    <StepImagesPicker
                      onPick={(files) => addStepFiles(idx, files)}
                    />
                    <div className="mt-1 text-xs text-gray-500">
                      Може да добавиш повече от една снимка към стъпката.
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={addStep}
                className="rounded bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600"
              >
                + Добави стъпка
              </button>
            </div>
          </div>

          {/* TIPS */}
          <div>
            <label className="block text-sm font-medium">Съвет / Бележка (по желание)</label>
            <textarea
              name="tips"
              rows={4}
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
              placeholder="Например: Ако нямаш X, можеш да замениш с Y..."
            />
          </div>

          <input type="hidden" name="description" value="" />

          <button
            disabled={loading}
            className="w-full rounded bg-orange-500 px-4 py-2 text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {loading ? "Публикуване..." : "Публикувай рецепта"}
          </button>

          {message && <div className="text-sm mt-2 text-red-600">{message}</div>}
        </form>
      </div>
    </div>
  );
}

function StepImagesPicker({ onPick }: { onPick: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="rounded border px-3 py-2 text-sm hover:bg-gray-50"
      >
        + Добави снимки
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async (e) => {
          const inputEl = e.currentTarget; // ✅ capture before await
          const rawFiles = Array.from(inputEl.files || []);
          if (!rawFiles.length) {
            inputEl.value = "";
            return;
          }

          const compressedFiles = await Promise.all(
            rawFiles.map((f) =>
              compressImageFile(f, { maxSize: 1600, quality: 0.75, mimeType: "image/webp" })
            )
          );

          onPick(compressedFiles);
          inputEl.value = "";
        }}
      />
    </div>
  );
}

async function compressImageFile(
  file: File,
  opts?: {
    maxSize?: number; // max width/height in px
    quality?: number; // 0..1
    mimeType?: "image/webp" | "image/jpeg";
  }
): Promise<File> {
  const maxSize = opts?.maxSize ?? 1600;
  const quality = opts?.quality ?? 0.75;
  const mimeType = opts?.mimeType ?? "image/webp";

  if (!file.type.startsWith("image/")) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  const { width, height } = bitmap;

  const scale = Math.min(1, maxSize / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  ctx.drawImage(bitmap, 0, 0, targetW, targetH);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, mimeType, quality)
  );

  if (!blob) return file;

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  const ext = mimeType === "image/webp" ? "webp" : "jpg";

  return new File([blob], `${baseName}.${ext}`, { type: mimeType });
}