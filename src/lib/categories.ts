// src/lib/categories.ts

export type CategoryDef = {
  key: string;
  label: string;
  icon: string;
};

// ✅ Main categories (tiles)
export const CATEGORIES: CategoryDef[] = [
  
  { key: "qica", label: "Яйца", icon: "🥚" },
  { key: "pileshko", label: "Пилешко", icon: "🐔" },
  { key: "svinsko", label: "Свинско", icon: "🐖" },
  { key: "teleshko", label: "Телешко", icon: "🐮" },
  { key: "agneshko_meso", label: "Агнешко", icon: "🐑" },
  { key: "pueshko_meso", label: "Пуешко", icon: "🦃" },
  { key: "zaeshko_meso", label: "Заешко", icon: "🐇" },
  { key: "pateshko", label: "Патешко", icon: "🦆" },
  { key: "riba", label: "Риба", icon: "🐟" },
  { key: "morski_darove", label: "Морски", icon: "🦐" },
  { key: "kayma", label: "Кайма", icon: "🥩" },
  { key: "kolbasi", label: "Колбаси", icon: "🍖" },
  { key: "pechiva", label: "Печива", icon: "🥐" },
  { key: "kremove", label: "Кремове", icon: "🍮" },
  { key: "supi", label: "Супи", icon: "🍲" },
  { key: "mlechni_produkti", label: "Млечни", icon: "🥛" },
  { key: "banitsa", label: "Баница", icon: "🥟" },
  { key: "mufini", label: "Мъфини", icon: "🧁" },
  { key: "napitki", label: "Напитки", icon: "🥤" },
  { key: "palachinki", label: "Палачинки", icon: "🥞" },
  { key: "pasta", label: "Паста", icon: "🍝" },
  { key: "pica", label: "Пица", icon: "🍕" },
  { key: "salati", label: "Салати", icon: "🥗" },
  { key: "sandvichi", label: "Сандвичи", icon: "🥪" },
  { key: "sladoled", label: "Сладолед", icon: "🍦" },
  { key: "sosove", label: "Сосове", icon: "🥫" },
  { key: "turshii", label: "Туршии", icon: "🥒" },
  { key: "torti", label: "Торти", icon: "🎂" },
  { key: "sladka", label: "Сладка", icon: "🍯" },
  { key: "sladki", label: "Сладки", icon: "🍪" },
  { key: "hlyab", label: "Хляб", icon: "🥖" },
  { key: "Bob", label: "Боб", icon: "🫘" },
  { key: "oriz", label: "Ориз", icon: "🍚" },
  { key: "plodove", label: "Плодове", icon: "🍎" },
  { key: "postni",  label: "Постни",  icon: "🥦"},
  { key: "kartofi", label: "Картофи", icon: "🥔" },
  { key: "burzi", label: "Бързи", icon: "⏲️" },
];

// ✅ Dietary filters
export const DIETARY_FILTERS: CategoryDef[] = [
  { key: "vegan", label: "Веган", icon: "🌱" },
  { key: "vegetarian", label: "Вегетариански", icon: "🥦" },
  { key: "gluten_free", label: "Без глутен", icon: "🚫" },
];

// ✅ Appliances (stored inside categories[])
export const APPLIANCES: CategoryDef[] = [
  { key: "multicooker", label: "Мултикукър", icon: "🍲" },
  { key: "air_fryer", label: "Airfryer", icon: "🍟" },
  { key: "bread_maker", label: "Хлебопекарна", icon: "🍞" },
  { key: "oven", label: "Фурна", icon: "🎛️" },
  { key: "grill", label: "Грил", icon: "🫕" },
  { key: "kettle", label: "Котлон", icon: "🍳" },

  // ✅ NEW
  { key: "blender", label: "Блендер", icon: "🥤" },
  { key: "pasteurizator", label: "Пастьоризатор", icon: "🧪" },
];

// ✅ Meal type filters (stored inside categories[])
export const MEAL_TYPES: CategoryDef[] = [
  { key: "zakuska", label: "Закуска", icon: "☕" },
  { key: "obqd", label: "Обяд", icon: "🌯" },
  { key: "vecherya", label: "Вечеря", icon: "🍽️" },

  // ✅ MOVED HERE
  { key: "deserti", label: "Десерти", icon: "🍰" },
];

export const CATEGORY_LABEL_BY_KEY = Object.fromEntries(
  [...CATEGORIES, ...DIETARY_FILTERS, ...APPLIANCES, ...MEAL_TYPES].map((c) => [
    c.key,
    c.label,
  ])
) as Record<string, string>;

export const CATEGORY_LABEL = CATEGORY_LABEL_BY_KEY;

export function categoryLabel(key: string): string {
  return CATEGORY_LABEL_BY_KEY[key] ?? key;
}
