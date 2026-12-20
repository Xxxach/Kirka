import { lazy, Suspense, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { tutorialForPath } from '../data/tutorials';
import { trackGoal } from '../analytics';

const loadDialog = () => import('./TutorialDialog');
const TutorialDialog = lazy(() => loadDialog().then((m) => ({ default: m.TutorialDialog })));

const seenKey = (id) => `kirka-tutorial-seen-${id}`;
const wasSeen = (id) => {
  try {
    return window.localStorage.getItem(seenKey(id)) === '1';
  } catch {
    return true;
  }
};

// Кнопка «Туториал» под «Описанием»: показывается только на страницах, где она нужна.
// Пока человек ни разу не открывал туториал, у кнопки горит точка-подсказка.
export function TutorialButton({ className = '' }) {
  const { pathname } = useLocation();
  const id = tutorialForPath(pathname);
  const [openFor, setOpenFor] = useState(null);
  const [opened, setOpened] = useState(() => new Set());

  if (!id) return null;

  const open = openFor === id;
  const seen = opened.has(id) || wasSeen(id);

  const openTutorial = () => {
    setOpenFor(id);
    setOpened((prev) => new Set(prev).add(id));
    try {
      window.localStorage.setItem(seenKey(id), '1');
    } catch {
      /* без хранилища точка просто появится снова */
    }
    trackGoal('tutorial_opened', { page: id });
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onPointerEnter={loadDialog}
        onTouchStart={loadDialog}
        onFocus={loadDialog}
        onClick={openTutorial}
        className={`hdr-glow relative flex items-center gap-1.5 rounded-full border border-white/70 bg-slate-200/65 py-1.5 pl-4 pr-5 text-xs font-medium text-slate-600 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-all duration-200 hover:bg-white/70 active:scale-95 select-none ${className}`}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
          <path d="M2 1.2v7.6a.6.6 0 0 0 .9.5l6-3.8a.6.6 0 0 0 0-1L2.9.7A.6.6 0 0 0 2 1.2Z" />
        </svg>
        Туториал
        {!seen && (
          <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5" aria-hidden="true">
            <span className="tut-ping absolute inline-flex h-full w-full rounded-full bg-[#7A2432] opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#7A2432]" />
          </span>
        )}
      </button>
      {open && (
        <Suspense fallback={null}>
          <TutorialDialog id={id} onClose={() => setOpenFor(null)} />
        </Suspense>
      )}
    </>
  );
}
