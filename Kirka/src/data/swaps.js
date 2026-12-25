// «Чем заменить»: подбор замен из того же справочника (та же подкатегория, при нехватке та же категория).
import { foods, portionNutrition } from './calories.js';
import { resolveFood } from './foodHelpers.js';

export const SWAP_MODES = [
  { id: 'light', label: 'Меньше калорий' },
  { id: 'protein', label: 'Больше белка' },
];

// Порция заменяющего продукта, ближайшая по весу к той, что на тарелке
export function nearestPortion(item, grams) {
  let best = 0;
  item.portions.forEach((portion, index) => {
    if (Math.abs(portion.grams - grams) < Math.abs(item.portions[best].grams - grams)) best = index;
  });
  return best;
}

export function findSwaps(item, grams, mode, limit = 6) {
  if (!item || String(item.id).startsWith('sw:')) return [];
  const same = (entry) => entry.id !== item.id && entry.unit === item.unit;
  let pool = foods.filter((entry) => same(entry) && entry.sub === item.sub);
  if (pool.length < 5) pool = foods.filter((entry) => same(entry) && entry.cat === item.cat);

  const now = portionNutrition(item, grams);
  const options = pool
    .map((entry) => {
      const base = resolveFood(entry);
      const index = nearestPortion(base, grams);
      const portion = base.portions[index];
      const nutrition = portionNutrition(base, portion.grams);
      return { item: base, index, portion, kcal: nutrition.kcal, p: nutrition.p, delta: nutrition.kcal - now.kcal };
    })
    // порция не должна отличаться от текущей больше чем вдвое, иначе сравнение нечестное
    .filter((entry) => entry.portion.grams >= grams / 2 && entry.portion.grams <= grams * 2);

  const picked =
    mode === 'protein'
      ? options.filter((entry) => entry.p >= now.p * 1.2 + 2 && entry.kcal <= now.kcal * 1.25).sort((a, b) => b.p - a.p)
      : options.filter((entry) => entry.kcal <= now.kcal * 0.85).sort((a, b) => a.kcal - b.kcal);
  return picked.slice(0, limit);
}
