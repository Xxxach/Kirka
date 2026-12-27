import { useEffect, useState } from 'react';
import { DialogShell } from './DialogShell';
import { useDialogClose } from './dialogClose';
import { CheckLoad, CheckReport, CheckRun, ChislaPortion, ChislaTable, ChislaTiles, ChislaTotal, TextFields, TextGenerate, TextPick } from './TutorialScenes';
import { STEP_MS, TUTORIALS } from '../data/tutorials';

const SCENES = {
  text: [TextPick, TextFields, TextGenerate],
  check: [CheckLoad, CheckRun, CheckReport],
  chisla: [ChislaTiles, ChislaPortion, ChislaTotal, ChislaTable],
};

const PILL =
  'rounded-full border border-white/70 bg-slate-200/65 px-4 h-9 text-sm font-medium text-slate-700 transition-[transform,background-color] duration-300 hover:bg-white/80 active:scale-95 disabled:pointer-events-none disabled:opacity-40';

function TutorialBody({ id }) {
  const requestClose = useDialogClose();
  const { steps } = TUTORIALS[id];
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Само листает по кругу, пока человек не взял управление на себя
  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => setStep((current) => (current + 1) % steps.length), STEP_MS);
    return () => clearTimeout(timer);
  }, [auto, step, steps.length]);

  const go = (next) => {
    setAuto(false);
    setStep(next);
  };
  const Scene = SCENES[id][step];
  const last = step === steps.length - 1;

  return (
    <div className="flex flex-col gap-3">
      <div className="h-[250px]" aria-hidden="true">
        <Scene key={`${id}-${step}`} />
      </div>

      <div className="px-1" aria-live="polite">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7A2432] text-xs font-bold text-white">{step + 1}</span>
          <h3 className="text-lg font-semibold leading-tight text-slate-800">{steps[step].caption}</h3>
        </div>
        <p className="mt-1 pl-[34px] text-sm text-slate-500">{steps[step].hint}</p>
      </div>

      <div className="flex items-center justify-center gap-1.5" role="group" aria-label="Шаги">
        {steps.map((item, index) => (
          <button
            key={item.caption}
            type="button"
            aria-label={`Шаг ${index + 1}`}
            aria-current={index === step}
            onClick={() => go(index)}
            className={`h-2 rounded-full transition-all duration-300 ${index === step ? 'w-6 bg-[#7A2432]' : 'w-2 bg-slate-300'}`}
          />
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button type="button" className={PILL} disabled={step === 0} onClick={() => go(step - 1)}>
          Назад
        </button>
        {last ? (
          <button
            type="button"
            className="gel ml-auto rounded-full bg-[#7A2432] px-8 py-2.5 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#5c1c28]"
            onClick={requestClose}
          >
            Понятно
          </button>
        ) : (
          <button type="button" className={`${PILL} ml-auto`} onClick={() => go(step + 1)}>
            Дальше
          </button>
        )}
      </div>
    </div>
  );
}

// Туториал: несколько коротких шагов с анимацией, которые сами проигрываются. Картинки рисуются в TutorialScenes.jsx.
export function TutorialDialog({ id, onClose }) {
  return (
    <DialogShell title={TUTORIALS[id].title} onClose={onClose}>
      <TutorialBody id={id} />
    </DialogShell>
  );
}
