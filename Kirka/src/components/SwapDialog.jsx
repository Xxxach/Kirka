import { useMemo, useState } from 'react';
import { DialogShell } from './DialogShell';
import { useDialogClose } from './dialogClose';
import { FoodIcon } from './FoodIcon';
import { SWAP_MODES, findSwaps } from '../data/swaps';

const CHIP =
  'flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-[transform,background-color,color] duration-200 active:scale-95';
const CHIP_OFF = 'border-white/70 bg-slate-200/65 text-slate-700 hover:bg-white/80';
const CHIP_ON = 'border-transparent bg-[#7A2432] text-white';

const round = (value) => Math.round(value);

// «Чем заменить»: подбирает из справочника лёгкие и белковые аналоги той же порции.
function SwapList({ entry, onSwap }) {
  const requestClose = useDialogClose();
  const { item, portion } = entry;
  const lists = useMemo(
    () => ({
      light: findSwaps(item, portion.grams, 'light'),
      protein: findSwaps(item, portion.grams, 'protein'),
    }),
    [item, portion.grams],
  );
  const [mode, setMode] = useState(lists.light.length || !lists.protein.length ? 'light' : 'protein');
  const options = lists[mode];

  return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl bg-slate-200/50 px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center text-[28px] leading-none">
              <FoodIcon icon={item.emoji} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-base font-semibold leading-tight text-slate-800">{item.displayName}</div>
              <div className="text-sm text-slate-500">
                {portion.label}, {portion.grams} {item.unit}
              </div>
            </div>
            <div className="whitespace-nowrap text-base font-bold tabular-nums text-slate-800">≈ {round(entry.nutrition.kcal / entry.row.count)}</div>
          </div>

          <div role="group" aria-label="Что важнее" className="flex flex-wrap gap-1.5">
            {SWAP_MODES.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={mode === option.id}
                onClick={() => setMode(option.id)}
                className={`${CHIP} ${mode === option.id ? CHIP_ON : CHIP_OFF}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {options.length === 0 ? (
            <p className="px-1 py-4 text-center text-sm text-slate-500">
              Для такой порции подходящих замен в справочнике нет. Попробуй другой режим выше.
            </p>
          ) : (
            <ul className="flex flex-col">
              {options.map((option) => (
                <li key={option.item.id} className="border-t border-slate-200/60">
                  <button
                    type="button"
                    onClick={() => {
                      onSwap(option.item, option.index);
                      requestClose();
                    }}
                    className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-2.5 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7A2432]/40"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center text-[28px] leading-none">
                      <FoodIcon icon={option.item.emoji} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-medium leading-tight text-slate-800">{option.item.name}</span>
                      <span className="block text-sm text-slate-500">
                        {option.portion.label}, {option.portion.grams} {option.item.unit}
                        {mode === 'protein' ? ` · белок ${round(option.p)} г` : ''}
                      </span>
                    </span>
                    <span className="flex flex-col items-end whitespace-nowrap">
                      <span className="text-base font-semibold tabular-nums text-[#7A2432]">≈ {round(option.kcal)}</span>
                      <span className={`text-xs font-medium tabular-nums ${option.delta <= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {option.delta <= 0 ? '−' : '+'}
                        {Math.abs(round(option.delta))} ккал
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
  );
}

export function SwapDialog({ entry, onClose, onSwap }) {
  return (
    <DialogShell title="Чем заменить" onClose={onClose}>
      <SwapList entry={entry} onSwap={onSwap} />
    </DialogShell>
  );
}
