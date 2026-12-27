import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isTextPathname, normalizePath } from '../data/textModes';

const OPTIONS = [{ to: '/', label: 'Антиплагиат' }, { to: '/generator', label: 'Генерация' }];
const PAD = 4;
const spring = 'cubic-bezier(0.34, 1.45, 0.64, 1)';

// Капсула с «каплей», как у вкладок и тумблера темы: можно нажать или перетащить
export function TextSwitch() {
  const path = normalizePath(useLocation().pathname);
  const navigate = useNavigate();
  const active = path === '/' ? 0 : 1;
  const ref = useRef(null);
  const press = useRef(null);
  const skipClick = useRef(false);
  const [drag, setDrag] = useState(null);
  const [lifted, setLifted] = useState(false);
  const [settling, setSettling] = useState(false);
  const [from, setFrom] = useState(active);
  const [dir, setDir] = useState(1);

  if (from !== active) {
    setFrom(active);
    setDir(active > from ? 1 : -1);
    setSettling(true);
  }
  useEffect(() => {
    if (!settling) return undefined;
    const timer = setTimeout(() => setSettling(false), 650);
    return () => clearTimeout(timer);
  }, [settling, active]);

  if (path !== '/' && !isTextPathname(path)) return null;

  const half = () => (ref.current.clientWidth - PAD * 2) / 2;
  const down = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    skipClick.current = false;
    const x = event.clientX - ref.current.getBoundingClientRect().left - PAD;
    const onDrop = x >= active * half() && x <= (active + 1) * half();
    press.current = { start: event.clientX, grab: onDrop ? x - active * half() : half() / 2, moved: false, index: active };
    setLifted(true);
  };
  const move = (event) => {
    const p = press.current;
    if (!p) return;
    if (!p.moved) {
      if (Math.abs(event.clientX - p.start) < 6) return;
      p.moved = true;
      ref.current.setPointerCapture?.(event.pointerId);
    }
    const x = event.clientX - ref.current.getBoundingClientRect().left - PAD - p.grab;
    const left = Math.min(half(), Math.max(0, x));
    p.index = left > half() / 2 ? 1 : 0;
    setDrag(left);
  };
  const up = () => {
    const p = press.current;
    press.current = null;
    setLifted(false);
    setDrag(null);
    if (!p?.moved) return;
    skipClick.current = true;
    if (p.index !== active) navigate(OPTIONS[p.index].to);
  };

  const left = drag === null ? (active ? '50%' : `${PAD}px`) : `${PAD + drag}px`;
  const right = drag === null ? (active ? `${PAD}px` : '50%') : `calc(50% - ${drag}px)`;
  const edges = drag === null ? `left ${dir > 0 ? '.55s' : '.3s'} ${spring}, right ${dir > 0 ? '.3s' : '.55s'} ${spring}` : 'left 0s, right 0s';

  return (
    <div className="page-shell flex justify-center pt-1 pb-5">
      <div
        ref={ref}
        role="group"
        aria-label="Режим текст-моментов"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="tab-capsule relative grid w-72 touch-none grid-cols-2 p-1 bg-slate-200/65 backdrop-blur-xl rounded-full border border-white/70 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.2)]"
      >
        <span
          aria-hidden="true"
          className={`tab-liquid${lifted ? ' is-lifted' : ''}${settling ? ' is-settling' : ''}`}
          style={{ left, right, transition: `${edges}, transform .4s ${spring}, top .35s ${spring}, bottom .35s ${spring}, background .3s ease, box-shadow .3s ease` }}
        />
        {OPTIONS.map((option, index) => (
          <button
            key={option.to}
            type="button"
            aria-current={index === active ? 'page' : undefined}
            onClick={() => {
              if (!skipClick.current && index !== active) navigate(option.to);
              skipClick.current = false;
            }}
            className={`relative z-10 rounded-full px-5 py-2 text-sm font-semibold select-none transition-colors duration-300 ${index === active ? 'text-[#7A2432]' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
