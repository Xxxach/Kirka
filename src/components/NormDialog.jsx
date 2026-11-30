import { useMemo, useState } from 'react';
import { DialogShell } from './DialogShell';
import { useDialogClose } from './dialogClose';
import { ACTIVITY, GOALS, SEX, calcNorm, validateNorm } from '../data/dayNorm';

const CHIP =
  'flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-[transform,background-color,color] duration-200 active:scale-95';
const CHIP_OFF = 'border-white/70 bg-slate-200/65 text-slate-700 hover:bg-white/80';
const CHIP_ON = 'border-transparent bg-[#7A2432] text-white';

function Pills({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`${CHIP} ${value === option.id ? CHIP_ON : CHIP_OFF}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function NumberField({ label, unit, value, onChange, error }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-slate-500">
      {label}
      <span className="relative block">
        <input
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 3))}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-11 text-base text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#7A2432]/50 focus:ring-1 focus:ring-[#7A2432]/30"
        />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">{unit}</span>
      </span>
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </label>
  );
}

// «Моя норма»: считает суточные калории и БЖУ по росту, весу, возрасту, активности и цели.
function NormForm({ saved, onSave, onReset }) {
  const requestClose = useDialogClose();
  const [form, setForm] = useState(
    () => saved?.inputs ?? { sex: 'f', age: '', height: '', weight: '', activity: 'light', goal: 'keep' },
  );
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const errors = validateNorm(form);
  const result = useMemo(() => (errors ? null : calcNorm(form)), [errors, form]);
  const activity = ACTIVITY.find((entry) => entry.id === form.activity);

  return (
        <div className="flex flex-col gap-3.5">
          <section>
            <div className="mb-1.5 px-1 text-sm font-medium text-slate-500">Пол</div>
            <Pills options={SEX} value={form.sex} onChange={set('sex')} label="Пол" />
          </section>

          <div className="flex gap-2">
            <NumberField label="Возраст" unit="лет" value={form.age} onChange={set('age')} error={form.age ? errors?.age : ''} />
            <NumberField label="Рост" unit="см" value={form.height} onChange={set('height')} error={form.height ? errors?.height : ''} />
            <NumberField label="Вес" unit="кг" value={form.weight} onChange={set('weight')} error={form.weight ? errors?.weight : ''} />
          </div>

          <section>
            <div className="mb-1.5 px-1 text-sm font-medium text-slate-500">Активность</div>
            <Pills options={ACTIVITY} value={form.activity} onChange={set('activity')} label="Активность" />
            <div className="mt-1.5 px-1 text-xs text-slate-400">{activity?.hint}</div>
          </section>

          <section>
            <div className="mb-1.5 px-1 text-sm font-medium text-slate-500">Цель</div>
            <Pills options={GOALS} value={form.goal} onChange={set('goal')} label="Цель" />
          </section>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            {result ? (
              <>
                <div className="flex items-baseline gap-1.5 text-[#7A2432]">
                  <span className="text-4xl font-bold leading-none tracking-tight tabular-nums">{result.kcal}</span>
                  <span className="text-base font-semibold">ккал в день</span>
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  Белки {result.p} г · Жиры {result.f} г · Углеводы {result.c} г
                </div>
                {result.notes.map((note) => (
                  <p key={note} className="mt-1.5 text-xs text-amber-600">
                    {note}
                  </p>
                ))}
              </>
            ) : (
              <p className="text-sm text-slate-500">Заполни возраст, рост и вес, и здесь появится твоя норма.</p>
            )}
          </div>

          <p className="px-1 text-xs text-slate-400">
            Это ориентир, а не медицинская рекомендация. Данные хранятся только в твоём браузере и никуда не отправляются.
          </p>

          <button
            type="button"
            disabled={!result}
            onClick={() => {
              onSave(form);
              requestClose();
            }}
            className="gel w-full rounded-full bg-[#7A2432] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5c1c28] disabled:opacity-50"
          >
            Сохранить норму
          </button>
          {saved ? (
            <button
              type="button"
              onClick={() => {
                onReset();
                requestClose();
              }}
              className="rounded-full border border-white/70 bg-slate-200/65 px-4 h-10 text-sm font-medium text-slate-700 transition-[transform,background-color] duration-300 hover:bg-white/80 active:scale-95"
            >
              Сбросить и вернуть 2000 ккал
            </button>
          ) : null}
        </div>
  );
}

// «Моя норма»: считает суточные калории и БЖУ по росту, весу, возрасту, активности и цели.
export function NormDialog({ saved, onClose, onSave, onReset }) {
  return (
    <DialogShell title="Моя норма на день" onClose={onClose}>
      <NormForm saved={saved} onSave={onSave} onReset={onReset} />
    </DialogShell>
  );
}
