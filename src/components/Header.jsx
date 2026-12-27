import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AdSlot } from './AdSlot';
import { FeedbackButton } from './FeedbackButton';
import { DescriptionButton } from './DescriptionButton';
import { TutorialButton } from './TutorialButton';
import { ThemeToggle } from './ThemeToggle';
import { GlassToggle } from './GlassToggle';
import { isTextPathname } from '../data/textModes';
import { SectionsPopover } from './SectionsPopover';
import { Logo, BetkaMetka, LogoInfo } from './Logo';

const tabs = [
  { to: '/', label: 'Текст-моменты', end: true },
  { to: '/photo-page', label: 'Фото-моменты' },
  { to: '/kod-page', label: 'Код-моменты' },
  { to: '/file-page', label: 'Файл-моменты' },
  { to: '/chisla-page', label: 'Числа-моменты' },
];

// Фон активной вкладки рисует «жидкий» индикатор (см. TabsCapsule), тут только цвет текста.
const tabClass = ({ isActive }) =>
  `relative z-10 px-4 py-1 pb-1.5 rounded-full text-sm font-medium text-center text-balance leading-tight transition-colors duration-300 select-none ${
    isActive ? 'text-[#7A2432]' : 'text-slate-500 hover:text-slate-800'
  }`;

function isTabActive(tab, pathname) {
  if (tab.end) return tab.to === '/' ? isTextPathname(pathname) || pathname === '/' : pathname === tab.to;
  return pathname === tab.to || pathname.startsWith(`${tab.to}/`);
}

// Капсула вкладок: одна «капля» переезжает между вкладками и тянется в сторону
// движения (ближний край бежит быстрее дальнего). Каплю можно схватить и перетащить:
// она «всплывает» над панелью, тянется за скоростью и пружинно садится на ближнюю вкладку.
function TabsCapsule() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeIndex = tabs.findIndex((tab) => isTabActive(tab, pathname));
  const capsuleRef = useRef(null);
  const tabRefs = useRef([]);
  const pressRef = useRef(null);
  const suppressClickRef = useRef(false);
  const timersRef = useRef([]);
  const [box, setBox] = useState(null);
  const [animate, setAnimate] = useState(false);
  const [prevIndex, setPrevIndex] = useState(activeIndex);
  const [dir, setDir] = useState(1);
  const [lifted, setLifted] = useState(false);
  const [settling, setSettling] = useState(false);
  const [drag, setDrag] = useState(null);

  if (prevIndex !== activeIndex) {
    setDir(activeIndex > prevIndex ? 1 : -1);
    setPrevIndex(activeIndex);
  }

  const boxOf = useCallback((index) => {
    const capsule = capsuleRef.current;
    const el = tabRefs.current[index];
    if (!capsule || !el) return null;
    return {
      left: el.offsetLeft,
      right: capsule.clientWidth - el.offsetLeft - el.offsetWidth,
    };
  }, []);

  const measure = useCallback(() => {
    setBox(boxOf(activeIndex));
  }, [activeIndex, boxOf]);

  useEffect(() => {
    const capsule = capsuleRef.current;
    if (!capsule) return undefined;
    const raf = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(capsule);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [measure]);

  // Первое появление индикатора без анимации, дальше — с ней.
  useEffect(() => {
    if (!box || animate) return undefined;
    const raf = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(raf);
  }, [box, animate]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const later = (fn, ms) => {
    timersRef.current.push(setTimeout(fn, ms));
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const capsule = capsuleRef.current;
    if (!capsule || !box || activeIndex < 0) return;
    const x = event.clientX - capsule.getBoundingClientRect().left;
    const width = capsule.clientWidth - box.right - box.left;
    const onDrop = x >= box.left && x <= box.left + width;
    pressRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      grab: onDrop ? x - box.left : width / 2,
      width,
      dragging: false,
      index: activeIndex,
      lastX: event.clientX,
      lastT: event.timeStamp,
      speed: 0,
    };
    if (onDrop) setLifted(true); // нажали на каплю: она сразу «всплывает»
  };

  const handlePointerMove = (event) => {
    const capsule = capsuleRef.current;
    if (!capsule) return;
    const rect = capsule.getBoundingClientRect();

    const press = pressRef.current;
    if (!press || press.id !== event.pointerId) return;
    if (!press.dragging) {
      if (Math.abs(event.clientX - press.startX) < 6) return;
      press.dragging = true;
      try {
        capsule.setPointerCapture?.(event.pointerId);
      } catch {
        // захват указателя не критичен
      }
      setLifted(true);
    }

    const first = tabRefs.current[0];
    const last = tabRefs.current[tabs.length - 1];
    if (!first || !last) return;
    const minLeft = first.offsetLeft;
    const maxLeft = last.offsetLeft + last.offsetWidth - press.width;
    const left = Math.min(maxLeft, Math.max(minLeft, event.clientX - rect.left - press.grab));

    // Скорость сглаживаем: капля растягивается, когда её тянут быстро.
    const dt = Math.max(1, event.timeStamp - press.lastT);
    press.speed = press.speed * 0.6 + ((event.clientX - press.lastX) / dt) * 0.4;
    press.lastX = event.clientX;
    press.lastT = event.timeStamp;
    const stretch = Math.min(16, Math.abs(press.speed) * 18);

    const center = left + press.width / 2;
    let nearest = 0;
    let best = Infinity;
    tabRefs.current.forEach((el, index) => {
      if (!el) return;
      const distance = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    press.index = nearest;

    setDrag({
      left: left - stretch / 2,
      right: capsule.clientWidth - (left + press.width) - stretch / 2,
      index: nearest,
    });
  };

  const finishPress = (event) => {
    const press = pressRef.current;
    if (!press || press.id !== event.pointerId) return;
    pressRef.current = null;
    setLifted(false);
    if (!press.dragging) return; // обычный клик, дальше работает сама ссылка

    const capsule = capsuleRef.current;
    try {
      capsule?.releasePointerCapture?.(event.pointerId);
    } catch {
      // не критично
    }
    suppressClickRef.current = true;
    later(() => {
      suppressClickRef.current = false;
    }, 80);

    const target = press.index;
    const targetBox = boxOf(target);
    setDrag(null);
    if (targetBox) setBox(targetBox);
    setDir(target >= activeIndex ? 1 : -1);
    setSettling(true);
    later(() => setSettling(false), 650);
    if (target !== activeIndex) navigate(tabs[target].to);
  };

  const handleClickCapture = (event) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const ease = 'cubic-bezier(0.34, 1.35, 0.64, 1)';
  const spring = 'cubic-bezier(0.34, 1.45, 0.64, 1)';
  const leadDuration = '0.3s';
  const lagDuration = '0.55s';
  const shown = drag || box;
  const edgeTransition = drag
    ? 'left 0s, right 0s'
    : animate
      ? `left ${dir > 0 ? lagDuration : leadDuration} ${ease}, right ${dir > 0 ? leadDuration : lagDuration} ${ease}`
      : 'left 0s, right 0s';
  const liftTransition = `transform 0.4s ${spring}, top 0.35s ${spring}, bottom 0.35s ${spring}, background 0.3s ease, box-shadow 0.3s ease`;

  const indicatorClass = `tab-liquid${lifted ? ' is-lifted' : ''}${settling ? ' is-settling' : ''}`;

  return (
    <div
      ref={capsuleRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPress}
      onPointerCancel={finishPress}
      onClickCapture={handleClickCapture}
      className="tab-capsule flex items-center justify-center gap-1 px-1 py-1 bg-slate-200/50 backdrop-blur-xl rounded-full border border-white/60 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.2)]"
    >
      {shown && activeIndex >= 0 && (
        <span
          aria-hidden="true"
          className={indicatorClass}
          style={{
            left: shown.left,
            right: shown.right,
            transition: `${edgeTransition}, ${liftTransition}`,
          }}
        />
      )}
      {tabs.map(({ to, label, end }, index) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          draggable={false}
          className={() =>
            tabClass({ isActive: drag ? index === drag.index : index === activeIndex })
          }
          ref={(el) => {
            tabRefs.current[index] = el;
          }}
        >
          {label.replace('-', ' ')}
        </NavLink>
      ))}
    </div>
  );
}

// Настоящее «преломление» для содержимого под шапкой: каналы R/G/B расходятся в стороны и растягиваются в цветные полосы.
// Работает через SVG-фильтр в backdrop-filter, это умеют только десктопные браузеры на Chromium. Остальным остаётся мягкая кромка из CSS.
const REFRACT_ON_MOBILE = true; // Android-Chrome тоже умеет; false выключит на телефонах, если будет тормозить
const REFRACT_SHIFT = 9; // насколько px расходятся каналы
const REFRACT_STREAK = '8 2'; // растяжение полос по горизонтали и вертикали

// Включаем эффект только в Chromium (Chrome, Edge, Opera, Яндекс, Android-Chrome). Safari и Firefox SVG-фильтры в backdrop-filter не умеют.
// Для проверки: добавь к адресу ?refract=on (принудительно включить) или ?refract=off (выключить).
function useRefractSupport() {
  useEffect(() => {
    const root = document.documentElement;
    const ua = navigator.userAgent;
    const forced = new URLSearchParams(window.location.search).get('refract');
    const chromium = /Chrome\/|Chromium\//.test(ua) && !/Firefox|FxiOS|CriOS|EdgiOS/.test(ua);
    const mobile = /Android|iPhone|iPad|iPod|Mobi/.test(ua);
    let on = chromium && (REFRACT_ON_MOBILE || !mobile);
    if (forced === 'on') on = true;
    if (forced === 'off') on = false;
    if (forced) console.info('[refract]', on ? 'включён' : 'выключен', { chromium, mobile });
    root.classList.toggle('has-svg-backdrop', on);
    return () => root.classList.remove('has-svg-backdrop');
  }, []);
}

function RefractDefs() {
  // Правило одно для обеих тем: в светлых местах слева розово-красный край, справа сине-голубой.
  // Сдвинутые слои лежат поверх несдвинутых, чтобы по краям шапки не оставалось пустых цветных полос.
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={REFRACT_STREAK} result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0.35 0 0 0 0  0 0 0 1 0" result="r" />
          <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0  0 0.65 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0  0 0 0.35 0 0  0 0 0.65 0 0  0 0 0 1 0" result="b" />
          <feOffset in="r" dx={-REFRACT_SHIFT} result="rs" />
          <feOffset in="b" dx={REFRACT_SHIFT} result="bs" />
          <feMerge result="rFull">
            <feMergeNode in="r" />
            <feMergeNode in="rs" />
          </feMerge>
          <feMerge result="bFull">
            <feMergeNode in="b" />
            <feMergeNode in="bs" />
          </feMerge>
          <feComposite in="rFull" in2="g" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="rg" />
          <feComposite in="rg" in2="bFull" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="rgb" />
          <feColorMatrix in="rgb" type="saturate" values="1.35" />
        </filter>
      </defs>
    </svg>
  );
}

export function Header() {
  useRefractSupport();
  const headerRef = useRef(null);

  useEffect(() => {
    const root = headerRef.current;
    if (!root) return undefined;
    const SELECTOR = '.glass-bar, .hdr-glow, .tab-capsule';
    const REACH = 70;
    let tiles = [];
    let dirty = true;
    let raf = 0;
    let point = null;

    const collect = () => {
      tiles = [...root.querySelectorAll(SELECTOR)]
        .map((el) => ({ el, rect: el.getBoundingClientRect(), lit: false }))
        .filter((tile) => tile.rect.width > 0 && tile.rect.height > 0);
      dirty = false;
    };

    const update = () => {
      raf = 0;
      if (!point) return;
      if (dirty) collect();
      tiles.forEach((tile) => {
        const { rect, el } = tile;
        const dx = Math.max(rect.left - point.x, 0, point.x - rect.right);
        const dy = Math.max(rect.top - point.y, 0, point.y - rect.bottom);
        const near = Math.hypot(dx, dy) < REACH;
        if (near) {
          el.style.setProperty('--gx', `${point.x - rect.left}px`);
          el.style.setProperty('--gy', `${point.y - rect.top}px`);
        }
        if (near !== tile.lit) {
          tile.lit = near;
          el.toggleAttribute('data-lit', near);
        }
      });
    };

    const onMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      point = { x: event.clientX, y: event.clientY };
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onLeave = () => {
      point = null;
      cancelAnimationFrame(raf);
      raf = 0;
      tiles.forEach((tile) => {
        if (tile.lit) {
          tile.lit = false;
          tile.el.removeAttribute('data-lit');
        }
      });
    };

    const markDirty = () => {
      dirty = true;
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerenter', markDirty);
    window.addEventListener('scroll', markDirty, { passive: true });
    window.addEventListener('resize', markDirty);
    root.addEventListener('animationend', markDirty);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerenter', markDirty);
      window.removeEventListener('scroll', markDirty);
      window.removeEventListener('resize', markDirty);
      root.removeEventListener('animationend', markDirty);
    };
  }, []);

  return (
    <div ref={headerRef} className="page-shell page-shell-tight hdr-intro pointer-events-none sticky top-0 z-50 flex flex-col gap-1 py-3">
      <RefractDefs />
      {/* Десктопная версия */}
      <div className="pointer-events-auto hidden md:flex items-center justify-between gap-15 px-5 py-4 glass-bar glass-refract rounded-3xl">
        <LogoInfo>
          <Logo className="h-9 w-auto" />
          <BetkaMetka />
        </LogoInfo>
        <AdSlot height="h-15" />
        <div className="flex flex-col w-80 items-center text-center">
          <p className="text-base font-semibold leading-tight text-[#7A2432]">ИИ без промптов</p>
          <p className="text-sm leading-tight">Выбери, нажми, готово</p>
          <p className="text-xs leading-tight text-slate-500">
            Бесплатно: только реклама и лимит 30-300 в день
          </p>
        </div>
      </div>

      <div className="hdr-row2 hidden md:grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        <div className="flex flex-wrap items-start gap-2">
          <DescriptionButton />
          <TutorialButton />
        </div>
        <TabsCapsule />
        <div className="flex items-start justify-end gap-2">
          <GlassToggle />
          <ThemeToggle />
          <FeedbackButton />
        </div>
      </div>

      {/* Моб версия */}
      <div className="md:hidden pointer-events-auto flex flex-col gap-2 px-3 py-3 glass-bar glass-refract [--glass-a:0.22] rounded-3xl">
        <div className="flex items-center justify-between gap-3 px-1">
          <LogoInfo>
            <Logo className="h-8 w-auto" />
            <BetkaMetka />
          </LogoInfo>
          <div className="flex min-w-0 flex-col items-end text-right">
            <p className="text-sm font-semibold leading-tight text-[#7A2432]">ИИ без промптов</p>
            <p className="text-xs leading-tight">Выбери, нажми, готово</p>
            <p className="text-[10px] leading-tight text-slate-500">
              Бесплатно · лимит 30-300 в день
            </p>
          </div>
        </div>

        <AdSlot />
      </div>

      {/* Мобильные разделы — отдельная плавающая «таблетка», как десктопные табы. */}
      <div className="md:hidden relative z-55 grid grid-cols-[1fr_auto_1fr] items-start gap-2 pointer-events-none">
        <div className="flex flex-col items-start gap-2">
          <DescriptionButton className="pointer-events-auto w-24 !px-0" />
          <TutorialButton className="pointer-events-auto w-24 justify-center !px-0" />
        </div>
        <FeedbackButton className="pointer-events-auto" />
        <div className="flex flex-col items-end gap-2">
          <SectionsPopover tabs={tabs} className="pointer-events-auto w-24 !px-0" />
          <ThemeToggle className="pointer-events-auto" />
          <GlassToggle className="pointer-events-auto" />
        </div>
      </div>
    </div>
  );
}
