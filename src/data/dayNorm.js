// Норма калорий и «сколько это в движении». Только расчёты, без React.
// Формулы: Миффлин-Сан Жеор для обмена веществ, коэффициенты активности, МЕТ из Compendium of Physical Activities.

export const SEX = [
  { id: 'f', label: 'Женщина' },
  { id: 'm', label: 'Мужчина' },
];

export const ACTIVITY = [
  { id: 'low', label: 'Сидячая', hint: 'Офис, мало ходьбы', k: 1.2 },
  { id: 'light', label: 'Лёгкая', hint: 'Прогулки, 1–3 тренировки в неделю', k: 1.375 },
  { id: 'mid', label: 'Средняя', hint: '3–5 тренировок в неделю', k: 1.55 },
  { id: 'high', label: 'Высокая', hint: 'Тяжёлый труд или спорт каждый день', k: 1.725 },
];

export const GOALS = [
  { id: 'lose', label: 'Похудеть' },
  { id: 'keep', label: 'Держать вес' },
  { id: 'gain', label: 'Набрать' },
];

export const LIMITS = { age: [18, 80], height: [140, 220], weight: [35, 250] };
export const DEFAULT_WEIGHT = 70;

const FIELD_NAMES = { age: 'Возраст', height: 'Рост', weight: 'Вес' };

// Ошибки по полям или null, если всё в порядке
export function validateNorm(form) {
  const errors = {};
  for (const key of Object.keys(LIMITS)) {
    const [min, max] = LIMITS[key];
    const value = Number(form[key]);
    if (!form[key]) errors[key] = '';
    else if (key === 'age' && value < min) errors[key] = 'Норма считается для взрослых, от 18 лет';
    else if (!(value >= min && value <= max)) errors[key] = `${FIELD_NAMES[key]}: от ${min} до ${max}`;
  }
  return Object.keys(errors).length ? errors : null;
}

const round10 = (value) => Math.round(value / 10) * 10;

// form: { sex, age, height, weight, activity, goal } (числа или строки с числами)
export function calcNorm(form) {
  const age = Number(form.age);
  const height = Number(form.height);
  const weight = Number(form.weight);
  const k = ACTIVITY.find((entry) => entry.id === form.activity)?.k ?? 1.375;
  const bmr = 10 * weight + 6.25 * height - 5 * age + (form.sex === 'm' ? 5 : -161);
  const tdee = bmr * k;
  const bmi = weight / (height / 100) ** 2;
  const notes = [];

  let goal = form.goal;
  if (goal === 'lose' && bmi < 18.5) {
    goal = 'keep';
    notes.push('При таком весе и росте худеть не стоит, поэтому посчитал норму для поддержания веса.');
  }

  let kcal = goal === 'lose' ? tdee * 0.85 : goal === 'gain' ? tdee * 1.1 : tdee;
  const floor = form.sex === 'm' ? 1500 : 1200;
  if (goal === 'lose' && kcal < floor) {
    kcal = floor;
    notes.push(`Ниже ${floor} ккал в день опускаться не стоит, поэтому норма поднята до этого минимума.`);
  }
  kcal = round10(kcal);

  const protein = Math.min(weight * (goal === 'keep' ? 1.4 : 1.8), (kcal * 0.3) / 4);
  const fat = (kcal * 0.28) / 9;
  const carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  return {
    kcal,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    goal,
    p: Math.round(protein),
    f: Math.round(fat),
    c: Math.round(carbs),
    notes,
  };
}

const STORAGE_KEY = 'kirka-norm-v1';

// Данные живут только в браузере человека и никуда не отправляются
export function loadNorm() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const inputs = JSON.parse(raw);
    if (validateNorm(inputs)) return null;
    return { inputs, result: calcNorm(inputs) };
  } catch {
    return null;
  }
}

export function saveNorm(inputs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
  } catch {
    /* приватный режим или хранилище отключено: норма просто не запомнится */
  }
  return { inputs, result: calcNorm(inputs) };
}

export function clearNorm() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ничего страшного */
  }
}

// ===== Сколько это в движении: ккал = МЕТ × вес × часы
export const MOVES = [
  { id: 'walk', label: 'Прогулка 5 км/ч', emoji: '🚶', met: 3.5 },
  { id: 'run', label: 'Бег 10 км/ч', emoji: '🏃', met: 9.8 },
  { id: 'bike', label: 'Велосипед', emoji: '🚴', met: 6.8 },
  { id: 'swim', label: 'Плавание', emoji: '🏊', met: 6 },
  { id: 'clean', label: 'Уборка', emoji: '🧹', met: 3.3 },
  { id: 'dance', label: 'Танцы', emoji: '💃', met: 5 },
];

export const minutesFor = (kcal, met, weight) => (kcal / (met * weight)) * 60;

export function formatMinutes(minutes) {
  const total = Math.max(1, Math.round(minutes));
  if (total < 60) return `${total} мин`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours >= 10) return `${hours} ч`;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
}

// Шаги за время прогулки: около 105 в минуту, округляем до сотни
export const stepsFor = (minutes) => Math.round((minutes * 105) / 100) * 100;
