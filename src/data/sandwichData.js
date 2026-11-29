// Конструктор бутерброда: хлеб и начинки из справочника калорий (id и номера порций как в calories.js).
// Здесь только данные и подсчёт, картинка рисуется в SandwichScene.jsx.
import { foodById, portionNutrition } from './calories.js';
import { food, resolveFood } from './foodHelpers.js';

// Хлеб: index — номер порции «один ломтик» в справочнике; crust/crumb — цвета корочки и мякиша
export const BREADS = [
  { id: 'bread_white', name: 'белый хлеб', label: 'Белый', index: 1, crust: '#C98F45', crumb: '#F6E3B0' },
  { id: 'bread_rye', name: 'чёрный хлеб', label: 'Чёрный', index: 1, crust: '#6B4A2E', crumb: '#A87A4A' },
  { id: 'borodinsky', name: 'бородинский хлеб', label: 'Бородинский', index: 0, crust: '#4A2E1E', crumb: '#7A5233', seeds: true },
  { id: 'wholegrain', name: 'зерновой хлеб', label: 'Зерновой', index: 0, crust: '#9A6A3A', crumb: '#D2A870', seeds: true },
  { id: 'toast', name: 'тост', label: 'Тост', index: 0, crust: '#D9A04A', crumb: '#F8EBC0' },
  { id: 'baguette', name: 'багет', label: 'Багет', index: 0, crust: '#B9803F', crumb: '#E3B864', long: true },
  { id: 'baton', name: 'батон', label: 'Батон', index: 0, crust: '#C98F45', crumb: '#F0D08A' },
];

// Начинки. count — сколько раз берётся выбранная порция; kind — как рисуется слой
export const FILLINGS = [
  { id: 'butter', foodId: 'butter', index: 1, count: 1, label: 'Масло', group: 'Намазки', kind: 'spread', color: '#F6E08A' },
  { id: 'cream_cheese', foodId: 'cream_cheese', index: 2, count: 1, label: 'Сливочный сыр', group: 'Намазки', kind: 'spread', color: '#F8F4EA' },
  { id: 'hummus', foodId: 'hummus', index: 1, count: 1, label: 'Хумус', group: 'Намазки', kind: 'spread', color: '#E8CFA0' },
  { id: 'peanut_butter', foodId: 'peanut_butter', index: 1, count: 1, label: 'Арахисовая паста', group: 'Намазки', kind: 'spread', color: '#B9803F' },
  { id: 'nutella', foodId: 'nutella', index: 1, count: 1, label: 'Шоколадная паста', group: 'Намазки', kind: 'spread', color: '#5A3420' },
  { id: 'jam', foodId: 'jam', index: 1, count: 1, label: 'Джем', group: 'Намазки', kind: 'spread', color: '#B3123A' },
  { id: 'cheese', foodId: 'cheese', index: 1, count: 1, label: 'Сыр', group: 'Сыр', kind: 'cheese', color: '#F6C945' },
  { id: 'mozzarella', foodId: 'mozzarella', index: 1, count: 1, label: 'Моцарелла', group: 'Сыр', kind: 'cheese', color: '#FFFDF5' },
  { id: 'ham', foodId: 'ham', index: 1, count: 1, label: 'Ветчина', group: 'Мясо и рыба', kind: 'slices', color: '#F0A8A4' },
  { id: 'boiled_sausage', foodId: 'boiled_sausage', index: 1, count: 1, label: 'Варёная колбаса', group: 'Мясо и рыба', kind: 'slices', color: '#E8A09A' },
  { id: 'smoked_sausage', foodId: 'smoked_sausage', index: 1, count: 1, label: 'Копчёная колбаса', group: 'Мясо и рыба', kind: 'slices', color: '#A8503C' },
  { id: 'bacon', foodId: 'bacon', index: 2, count: 1, label: 'Бекон', group: 'Мясо и рыба', kind: 'bacon', color: '#C45A4A' },
  { id: 'salmon_salted', foodId: 'salmon_salted', index: 1, count: 1, label: 'Красная рыба', group: 'Мясо и рыба', kind: 'fish', color: '#F29E86' },
  { id: 'tuna', foodId: 'tuna', index: 0, count: 2, label: 'Тунец', group: 'Мясо и рыба', kind: 'fish', color: '#E5B8A0' },
  { id: 'red_caviar', foodId: 'red_caviar', index: 1, count: 1, label: 'Красная икра', group: 'Мясо и рыба', kind: 'caviar', color: '#E8421F' },
  { id: 'egg_boiled', foodId: 'egg_boiled', index: 0, count: 1, label: 'Яйцо', group: 'Яйцо и овощи', kind: 'egg', color: '#FFFFFF' },
  { id: 'tomato', foodId: 'tomato', index: 0, count: 1, label: 'Помидор', group: 'Яйцо и овощи', kind: 'tomato', color: '#E8423F' },
  { id: 'cucumber', foodId: 'cucumber', index: 0, count: 1, label: 'Огурец', group: 'Яйцо и овощи', kind: 'cucumber', color: '#A8D17A' },
  { id: 'lettuce', foodId: 'lettuce', index: 0, count: 1, label: 'Салат', group: 'Яйцо и овощи', kind: 'lettuce', color: '#8DC25A' },
  { id: 'avocado', foodId: 'avocado', index: 0, count: 1, label: 'Авокадо', group: 'Яйцо и овощи', kind: 'avocado', color: '#C5DE7A' },
  { id: 'mayo', foodId: 'mayo', index: 0, count: 1, label: 'Майонез', group: 'Соусы', kind: 'sauce', color: '#FBF1D2' },
  { id: 'ketchup', foodId: 'ketchup', index: 0, count: 1, label: 'Кетчуп', group: 'Соусы', kind: 'sauce', color: '#D3202F' },
  { id: 'mustard', foodId: 'mustard', index: 0, count: 1, label: 'Горчица', group: 'Соусы', kind: 'sauce', color: '#E3B41A' },
];

export const FILLING_GROUPS = ['Намазки', 'Сыр', 'Мясо и рыба', 'Яйцо и овощи', 'Соусы'];

export const fillingById = Object.fromEntries(FILLINGS.map((entry) => [entry.id, entry]));
export const breadById = Object.fromEntries(BREADS.map((entry) => [entry.id, entry]));

export const MAX_REPEAT = 2;

// Высоты слоёв на картинке (общие для окна, иконки и стола)
export const HEIGHT = {
  breadBottom: 30,
  breadTop: 50,
  cheese: 12,
  slices: 13,
  bacon: 11,
  egg: 13,
  tomato: 13,
  cucumber: 9,
  lettuce: 16,
  avocado: 10,
  fish: 11,
  spread: 8,
  sauce: 7,
  caviar: 11,
};
const OVERLAP = 2;

// Слои снизу вверх: нижний хлеб, начинки (×2 даёт второй слой чуть сдвинутый и зеркальный), верхний хлеб
export function stackLayers(breadId, picked, closed) {
  const layers = [{ key: `bottom-${breadId}`, type: 'bottom', h: HEIGHT.breadBottom, dx: 0, flip: false }];
  picked.forEach(({ id, n }) => {
    for (let i = 0; i < n; i += 1) {
      layers.push({ key: i ? `${id}#${i + 1}` : id, type: 'filling', id, h: HEIGHT[fillingById[id].kind], dx: i ? 6 : 0, flip: i > 0 });
    }
  });
  if (closed) layers.push({ key: `top-${breadId}`, type: 'top', h: HEIGHT.breadTop, dx: 0, flip: false });
  let cursor = 0;
  const placed = layers.map((layer) => {
    const y = cursor;
    cursor += layer.h - OVERLAP;
    return { ...layer, y };
  });
  return { layers: placed, total: cursor + OVERLAP };
}

// Строки для расчёта: хлеб (один ломтик снизу и один сверху, если накрыт) и начинки с учётом ×2
export function sandwichEntries(breadId, picked, closed) {
  const bread = breadById[breadId];
  return [
    { foodId: bread.id, index: bread.index, count: closed ? 2 : 1 },
    ...picked.map(({ id, n }) => {
      const entry = fillingById[id];
      return { foodId: entry.foodId, index: entry.index, count: entry.count * n };
    }),
  ];
}

// Калории, БЖУ и вес всего бутерброда
export function sandwichTotals(entries) {
  return entries.reduce(
    (sum, entry) => {
      const item = resolveFood(foodById[entry.foodId]);
      const grams = item.portions[entry.index].grams * entry.count;
      const n = portionNutrition(item, item.portions[entry.index].grams, entry.count);
      return { kcal: sum.kcal + n.kcal, p: sum.p + n.p, f: sum.f + n.f, c: sum.c + n.c, grams: sum.grams + grams };
    },
    { kcal: 0, p: 0, f: 0, c: 0, grams: 0 },
  );
}

// Код бутерброда: он же id продукта на тарелке, например sw:bread_white:c:butter,cheese*2,ham
export const sandwichCode = (breadId, picked, closed) =>
  `sw:${breadId}:${closed ? 'c' : 'o'}:${picked.map(({ id, n }) => (n > 1 ? `${id}*${n}` : id)).join(',')}`;

export function parseSandwichCode(code) {
  const parts = String(code).split(':');
  if (parts.length !== 4 || parts[0] !== 'sw' || !breadById[parts[1]] || !['c', 'o'].includes(parts[2])) return null;
  const picked = [];
  for (const token of parts[3] ? parts[3].split(',') : []) {
    const [id, times = '1'] = token.split('*');
    const n = Number(times);
    if (!fillingById[id] || !(n >= 1 && n <= MAX_REPEAT)) return null;
    picked.push({ id, n });
  }
  return { breadId: parts[1], closed: parts[2] === 'c', picked };
}

// Подпись состава: «белый хлеб, масло, сыр ×2»
const sandwichLabel = ({ breadId, picked }) =>
  [breadById[breadId].name, ...picked.map(({ id, n }) => `${fillingById[id].label.toLowerCase()}${n > 1 ? ` ×${n}` : ''}`)].join(', ');

const cache = new Map();

// Собранный бутерброд как один продукт: одна порция, КБЖУ на 100 г считаются из состава
export function sandwichFood(code) {
  if (cache.has(code)) return cache.get(code);
  const spec = parseSandwichCode(code);
  let item = null;
  if (spec) {
    const totals = sandwichTotals(sandwichEntries(spec.breadId, spec.picked, spec.closed));
    const grams = Math.max(1, Math.round(totals.grams));
    const per = (value) => Math.round((value / grams) * 1000) / 10;
    item = food(code, 'dish', `svg:${code}`, 'Бутерброд', per(totals.kcal), per(totals.p), per(totals.f), per(totals.c), [[sandwichLabel(spec), grams]], { sub: 'main' });
  }
  cache.set(code, item);
  return item;
}

// Продукт справочника или собранный бутерброд
export const findFood = (id) => foodById[id] ?? (String(id).startsWith('sw:') ? sandwichFood(id) : undefined);
