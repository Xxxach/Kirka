import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SandwichScene } from './SandwichScene';
import { FoodIcon } from './FoodIcon';
import { foodById } from '../data/calories';
import { BREADS, FILLINGS, FILLING_GROUPS, sandwichEntries, sandwichTotals } from '../data/sandwichData';

const CHIP =
  'flex h-9 items-center gap-1.5 rounded-full border pl-2 pr-3 text-sm font-medium transition-[transform,background-color,color] duration-200 active:scale-95';
const CHIP_OFF = 'border-white/70 bg-slate-200/65 text-slate-700 hover:bg-white/80';
const CHIP_ON = 'border-transparent bg-[#7A2432] text-white';
const BUTTON =
  'rounded-full border border-white/70 bg-slate-200/65 px-4 h-10 text-sm font-medium text-slate-700 transition-[transform,background-color] duration-300 hover:bg-white/80 active:scale-95';

function Chip({ on, icon, label, onClick }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}>
      <span className="flex h-5 w-5 items-center justify-center text-base leading-none">
        <FoodIcon icon={icon} />
      </span>
      {label}
    </button>
  );
}

const round = (value) => Math.round(value);

// «Собери бутерброд»: справа выбираешь хлеб и начинку, слева он собирается слой за слоем.
export function SandwichDialog({ open, onClose, onAdd }) {
  const [dark] = useState(() => document.documentElement.classList.contains('dark-theme'));
  const [breadId, setBreadId] = useState('bread_white');
  const [picked, setPicked] = useState([]);
  const [closed, setClosed] = useState(true);
  const [shown, setShown] = useState(false);
  const closeTimer = useRef(0);

  const entries = useMemo(() => sandwichEntries(breadId, picked, closed), [breadId, picked, closed]);
  const totals = useMemo(() => sandwichTotals(entries), [entries]);

  useEffect(() => {
    if (!open) return undefined;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => {
      cancelAnimationFrame(id);
      setShown(false);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const requestClose = useCallback(() => {
    setShown(false);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(onClose, 220);
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, requestClose]);

  if (!open) return null;

  const toggle = (id) => setPicked((list) => (list.some((entry) => entry.id === id) ? list.filter((entry) => entry.id !== id) : [...list, { id, n: 1 }]));
  // ×2: тот же ингредиент вторым слоем (повторное нажатие возвращает один)
  const twice = (id) => setPicked((list) => list.map((entry) => (entry.id === id ? { ...entry, n: entry.n === 1 ? 2 : 1 } : entry)));

  return createPortal(
    <div
      className={`fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Собери бутерброд"
        className={`flex w-full sm:max-w-5xl max-h-[94vh] flex-col overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
      >
        <div className="flex items-center justify-between gap-3 px-1 pb-2">
          <h2 className="text-base font-semibold text-slate-800">Собери бутерброд</h2>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70"
            onClick={requestClose}
            aria-label="Закрыть"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1.1fr_1fr] sm:items-start">
          <div className="sticky top-0 z-10 -mx-1 bg-white px-1 pb-1 sm:static sm:mx-0 sm:px-0 sm:pb-0">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="mx-auto max-h-[34vh] sm:max-h-none" style={{ aspectRatio: '420 / 330' }}>
                <SandwichScene breadId={breadId} picked={picked} closed={closed} dark={dark} />
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <section>
              <div className="mb-1.5 px-1 text-sm font-medium text-slate-500">Хлеб</div>
              <div className="flex flex-wrap gap-1.5">
                {BREADS.map((bread) => (
                  <Chip key={bread.id} on={breadId === bread.id} icon={foodById[bread.id].emoji} label={bread.label} onClick={() => setBreadId(bread.id)} />
                ))}
              </div>
            </section>

            <section>
              <div className="mb-1.5 px-1 text-sm font-medium text-slate-500">Начинка: слои ложатся по порядку</div>
              <div className="flex flex-col gap-2.5">
                {FILLING_GROUPS.map((group) => (
                  <div key={group}>
                    <div className="mb-1 px-1 text-xs text-slate-400">{group}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {FILLINGS.filter((entry) => entry.group === group).map((entry) => {
                        const chosen = picked.find((item) => item.id === entry.id);
                        const icon = foodById[entry.foodId].emoji;
                        return (
                          <div key={entry.id} className="flex">
                            {chosen ? (
                              <div className="inline-flex h-9 overflow-hidden rounded-full border border-[#7A2432]">
                                <button
                                  type="button"
                                  aria-pressed
                                  onClick={() => toggle(entry.id)}
                                  className="flex h-full items-center gap-1.5 bg-[#7A2432] pl-2 pr-3 text-sm font-medium text-white transition-opacity duration-200 active:opacity-85"
                                >
                                  <span className="flex h-5 w-5 items-center justify-center text-base leading-none">
                                    <FoodIcon icon={icon} />
                                  </span>
                                  {entry.label}
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={chosen.n === 2}
                                  aria-label={`${entry.label}: двойная порция`}
                                  onClick={() => twice(entry.id)}
                                  className={`sw-grow flex h-full items-center justify-center whitespace-nowrap text-sm font-semibold transition-colors duration-300 ${chosen.n === 2 ? 'border-l border-white/30 bg-[#7A2432] text-white' : 'bg-white text-[#7A2432]'}`}
                                >
                                  ×2
                                </button>
                              </div>
                            ) : (
                              <Chip on={false} icon={icon} label={entry.label} onClick={() => toggle(entry.id)} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <button
              type="button"
              role="switch"
              aria-checked={closed}
              onClick={() => setClosed((value) => !value)}
              className={`flex h-11 items-center justify-between rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${closed ? CHIP_ON : CHIP_OFF}`}
            >
              Накрыть вторым хлебом
              <span className={`relative h-6 w-10 rounded-full transition-colors duration-200 ${closed ? 'bg-white/35' : 'bg-slate-400/50'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200 ${closed ? 'left-[18px]' : 'left-0.5'}`} />
              </span>
            </button>

            <div className="rounded-2xl border border-slate-200 bg-white p-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5 text-[#7A2432]">
                  <span className="text-4xl font-bold leading-none tracking-tight tabular-nums">≈ {round(totals.kcal)}</span>
                  <span className="text-base font-semibold">ккал</span>
                </div>
                <div className="text-right text-xs text-slate-500">{round(totals.grams)} г</div>
              </div>
              <div className="mt-1 text-sm text-slate-500">
                Белки {round(totals.p)} · Жиры {round(totals.f)} · Углеводы {round(totals.c)}
              </div>
            </div>

            <button
              type="button"
              className="gel w-full rounded-full bg-[#7A2432] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5c1c28]"
              onClick={() => onAdd({ breadId, picked, closed })}
            >
              Добавить на тарелку
            </button>
            <button
              type="button"
              className={BUTTON}
              onClick={() => {
                setPicked([]);
                setBreadId('bread_white');
                setClosed(true);
              }}
            >
              Начать заново
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
