import { useEffect, useState } from 'react';

// Картинки шагов туториала: маленькие «живые» копии интерфейса, которые сами проигрываются.
// Все задержки идут через переменную --d, анимации лежат в index.css (tut-*).

const reduced = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const at = (delay) => ({ '--d': `${delay}s` });

function Scene({ children }) {
  return <div className="tut-scene relative h-full w-full overflow-hidden rounded-2xl bg-slate-200/40 p-3">{children}</div>;
}

// Курсор едет к цели (from → to в процентах кадра), нажимает и оставляет круг на экране
function Tap({ from, to, delay }) {
  return (
    <>
      <span className="tut-cursor" style={{ '--x0': from[0], '--y0': from[1], '--x1': to[0], '--y1': to[1], ...at(delay) }} aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24">
          <path d="M5 3l14 8-6 1.5L10 19 5 3z" fill="#1f2937" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="tut-ripple" style={{ left: to[0], top: to[1], ...at(delay + 1.05) }} aria-hidden="true" />
    </>
  );
}

function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 4.500 6 8l3.500-3.500" />
    </svg>
  );
}

const CARD = 'rounded-2xl border border-slate-200 bg-white';

// Число «набегает» от нуля, как в итоге на странице
function CountUp({ to, delay }) {
  const [value, setValue] = useState(() => (reduced() ? to : 0));
  useEffect(() => {
    if (reduced()) return undefined;
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const frame = (now) => {
        const p = Math.min(1, (now - start) / 900);
        setValue(Math.round(to * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, delay * 1000);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, delay]);
  return <>{value}</>;
}

/* ===================== Текст-моменты ===================== */

export function TextPick() {
  const items = ['Резюме', 'Поздравление', 'Заявление / претензия', 'Пост для соцсети'];
  return (
    <Scene>
      <div className={`tut-in ${CARD} p-3`} style={at(0)}>
        <div className="text-[11px] text-slate-400">Что генерируем</div>
        <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800">
          Резюме <Chevron />
        </div>
      </div>
      <div className={`tut-in mt-1.5 ${CARD} p-1.5 shadow-lg`} style={at(0.5)}>
        {items.map((item, index) => (
          <div key={item} className={`rounded-xl px-3 py-1.5 text-sm text-slate-700 ${index === 1 ? 'tut-pick' : ''}`} style={index === 1 ? at(2.05) : undefined}>
            {item}
          </div>
        ))}
      </div>
      <Tap from={['88%', '108%']} to={['40%', '57%']} delay={0.9} />
    </Scene>
  );
}

export function TextFields() {
  const rows = [
    ['Кому', 'Маме'],
    ['Повод', 'День рождения'],
    ['Тон', 'Тёплый'],
  ];
  return (
    <Scene>
      <div className={`tut-in ${CARD} flex flex-col gap-2.5 p-3`} style={at(0)}>
        {rows.map(([label, value], index) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-500">{label}</span>
            <span className="relative flex h-9 w-44 items-center justify-between rounded-xl border border-dashed border-slate-300 px-3 text-sm text-slate-400">
              Выбрать <Chevron />
              <span
                className="tut-pop absolute inset-0 flex items-center justify-between rounded-xl border border-transparent bg-[#7A2432] px-3 text-sm font-medium text-white"
                style={at(0.6 + index * 0.9)}
              >
                {value}
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 7.5l3 3 6-7" />
                </svg>
              </span>
            </span>
          </div>
        ))}
      </div>
      <p className="tut-in mt-3 px-1 text-center text-xs text-slate-500" style={at(3.2)}>
        Больше ничего писать не нужно
      </p>
    </Scene>
  );
}

export function TextGenerate() {
  return (
    <Scene>
      <div className={`tut-in ${CARD} p-3`} style={at(2.7)}>
        <p className="text-[13px] leading-snug text-slate-700">
          Дорогая мама! Поздравляю тебя с днём рождения. Желаю здоровья, тепла и радости в каждом дне.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {['Короче', 'Длиннее', 'Проще', 'Ещё вариант'].map((label) => (
            <span key={label} className="rounded-full border border-white/70 bg-slate-200/65 px-3 py-1 text-[11px] font-medium text-slate-600">
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-3 bottom-3">
        <div className="tut-press rounded-full bg-[#7A2432] py-2.5 text-center text-sm font-medium text-white shadow-sm" style={at(1.45)}>
          Генерировать
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-300/70">
          <div className="tut-fill h-full rounded-full bg-[#7A2432]" style={at(1.6)} />
        </div>
      </div>
      <Tap from={['90%', '108%']} to={['52%', '86%']} delay={0.35} />
    </Scene>
  );
}

/* ===================== Числа-моменты ===================== */

export function ChislaTiles() {
  const tiles = [
    ['☕', 'Кофе чёрный', '1 ккал · 100 мл'],
    ['🥣', 'Гречка варёная', '105 ккал · 100 г'],
    ['🥛', 'Молоко 3,2%', '60 ккал · 100 мл'],
    ['🍶', 'Йогурт натуральный', '49–61 ккал · 100 г'],
  ];
  return (
    <Scene>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map(([icon, name, kcal], index) => (
          <div
            key={name}
            className={`tut-in ${CARD} flex flex-col items-center gap-0.5 px-2 py-3 text-center ${index === 2 ? 'tut-ring' : ''}`}
            style={index === 2 ? { ...at(0.1 * index), '--d2': '2.05s' } : at(0.1 * index)}
          >
            <span className="text-2xl leading-none">{icon}</span>
            <span className="text-[13px] font-medium text-slate-800">{name}</span>
            <span className="text-[11px] text-slate-400">{kcal}</span>
          </div>
        ))}
      </div>
      <Tap from={['90%', '108%']} to={['26%', '62%']} delay={0.8} />
    </Scene>
  );
}

export function ChislaPortion() {
  const rows = [
    ['Маленькая кружка', '150 мл', '≈ 90 ккал'],
    ['Стакан', '200 мл', '≈ 120 ккал'],
    ['Большая кружка', '300 мл', '≈ 180 ккал'],
  ];
  return (
    <Scene>
      <div className={`tut-in ${CARD} p-3 shadow-lg`} style={at(0)}>
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          <span className="text-2xl leading-none">🥛</span>
          <div>
            <div className="text-sm font-semibold text-slate-800">Молоко 3,2%</div>
            <div className="text-[11px] text-slate-400">60 ккал на 100 мл</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-col">
          {rows.map(([name, size, kcal], index) => (
            <div
              key={name}
              className={`flex items-center justify-between rounded-xl px-2.5 py-2 ${index === 1 ? 'tut-pick' : ''}`}
              style={index === 1 ? at(2.05) : undefined}
            >
              <span>
                <span className="block text-[13px] font-medium">{name}</span>
                <span className="block text-[11px] opacity-70">{size}</span>
              </span>
              <span className="text-[13px] font-semibold tabular-nums">{kcal}</span>
            </div>
          ))}
        </div>
      </div>
      <Tap from={['90%', '108%']} to={['45%', '58%']} delay={0.9} />
    </Scene>
  );
}

const MACROS = { p: '#FF375F', f: '#FF9F0A', c: '#32ADE6' };

function MacroPills({ items, delay, className }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map(([key, label]) => (
        <span key={key} className="tut-in rounded-full px-2.5 py-1 text-[11px] font-bold text-white" style={{ ...at(delay), backgroundColor: MACROS[key] }}>
          {label}
        </span>
      ))}
    </div>
  );
}

export function ChislaTotal() {
  return (
    <Scene>
      <div className={`tut-in ${CARD} p-3`} style={at(0)}>
        <div className="text-[11px] text-slate-400">Всего</div>
        <div className="flex items-baseline gap-1.5 text-[#7A2432]">
          <span className="text-4xl font-bold leading-none tabular-nums">
            ≈ <CountUp to={120} delay={0.4} />
          </span>
          <span className="text-sm font-semibold">ккал</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
          <span>Ориентир: 2000 ккал в день</span>
          <span>6%</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="tut-fill h-full w-[6%] rounded-full bg-[#7A2432]" style={at(0.5)} />
        </div>
        <MacroPills items={[['p', 'Белки 6 г'], ['f', 'Жиры 6 г'], ['c', 'Углеводы 9 г']]} delay={1.3} className="mt-2.5" />
      </div>
      <div className="tut-in mt-2 flex gap-2" style={at(2.1)}>
        <span className="tut-press flex-1 rounded-full bg-[#7A2432] py-2 text-center text-xs font-semibold text-white" style={at(3.45)}>
          Посмотреть стол
        </span>
        <span className="flex-1 rounded-full border border-white/70 bg-slate-200/65 py-2 text-center text-xs font-semibold text-slate-700">Собрать бутерброд</span>
      </div>
      <Tap from={['88%', '108%']} to={['26%', '78%']} delay={2.4} />
    </Scene>
  );
}

export function ChislaTable() {
  const food = [
    ['🥛', 70, 62, 0.4],
    ['🍞', 122, 92, 0.9],
    ['🥗', 80, 124, 1.4],
  ];
  return (
    <Scene>
      <div className={`tut-in ${CARD} flex h-full gap-3 p-3`} style={at(0)}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="text-[11px] font-bold tracking-[0.18em] text-[#7A2432]">МОЙ СТОЛ</div>
          <div className="mt-1 text-2xl font-bold leading-tight text-slate-800">≈ 514 ккал</div>
          <MacroPills items={[['p', 'Белки 22 г'], ['f', 'Жиры 18 г'], ['c', 'Углеводы 62 г']]} delay={0.6} className="mt-2" />
          <div className="mt-2 text-[11px] text-slate-500">Молоко, хлеб, салат</div>
          <div className="tut-pop mt-auto rounded-full bg-[#7A2432] py-2 text-center text-xs font-semibold text-white" style={at(2.1)}>
            Поделиться столом
          </div>
        </div>
        <div className="flex w-[38%] items-center justify-center rounded-xl" style={{ backgroundColor: '#f3e9d6' }}>
          <svg viewBox="0 0 200 180" className="h-full w-full">
            <circle cx="100" cy="90" r="62" fill="#ffffff" stroke="#d9cbb0" strokeWidth="2" />
            <circle cx="100" cy="90" r="48" fill="none" stroke="#e8dec9" strokeWidth="2" />
            <path d="M20 45v24q0 8 6 8t6-8V45M26 45v90" fill="none" stroke="#8a8f98" strokeWidth="3" strokeLinecap="round" />
            <path d="M176 135V45q10 12 8 46h-8" fill="none" stroke="#8a8f98" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {food.map(([icon, x, y, delay]) => (
              <g key={icon} transform={`translate(${x} ${y})`}>
                <text className="tut-pop" style={{ ...at(delay), transformBox: 'fill-box', transformOrigin: 'center' }} fontSize="34" textAnchor="middle">
                  {icon}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </Scene>
  );
}

/* ===================== Антиплагиат ===================== */

const BTN = 'tut-press rounded-full bg-[#7A2432] py-2 text-center text-xs font-semibold text-white';
const GHOST = 'rounded-full bg-slate-200/70 py-2 text-center text-xs font-semibold text-slate-600';

export function CheckLoad() {
  return (
    <Scene>
      <div className={`tut-in ${CARD} p-3`} style={at(0)}>
        <div className="text-[11px] text-slate-400">Твоя работа</div>
        <div className={`mt-2 ${BTN}`} style={at(1.45)}>Выбрать файл</div>
        <div className="tut-pop mt-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800" style={at(2)}>Курсовая.docx</div>
      </div>
      <div className={`tut-in mt-2 ${CARD} p-3 text-xs text-slate-400`} style={at(2.4)}>или вставь текст сюда</div>
      <Tap from={['88%', '108%']} to={['50%', '25%']} delay={0.4} />
    </Scene>
  );
}

export function CheckRun() {
  return (
    <Scene>
      <div className={`tut-in ${CARD} h-[120px] p-3 text-sm leading-7 text-slate-700`} style={at(0)}>
        Кошки любят спать на окне. Кошки любят спать на окне.
      </div>
      <div className="tut-in mt-2 flex gap-2" style={at(0.3)}>
        <span className={`flex-1 ${BTN}`} style={at(1.65)}>Проверить</span>
        <span className={`flex-1 ${GHOST}`}>Найти в Википедии</span>
      </div>
      <Tap from={['88%', '108%']} to={['26%', '62%']} delay={0.6} />
    </Scene>
  );
}

export function CheckReport() {
  return (
    <Scene>
      <div className="grid grid-cols-2 gap-2">
        {[['Повторы', '40%'], ['Штампы', '1']].map(([label, value], i) => (
          <div key={label} className={`tut-pop ${CARD} p-2.5`} style={at(0.2 + i * 0.3)}>
            <div className="text-[11px] text-slate-500">{label}</div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
          </div>
        ))}
      </div>
      <div className={`tut-in mt-2 h-[74px] ${CARD} p-3 text-xs leading-6 text-slate-700`} style={at(0.9)}>
        Кошки любят спать на окне. <mark className="bg-amber-300/60 text-inherit">Кошки любят спать на окне.</mark>
      </div>
      <div className={`mt-2 ${BTN}`} style={at(2.85)}>Скачать отчёт</div>
      <Tap from={['88%', '108%']} to={['50%', '75%']} delay={1.8} />
    </Scene>
  );
}
