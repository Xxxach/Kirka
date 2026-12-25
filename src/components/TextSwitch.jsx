import { NavLink } from 'react-router-dom';

const item = ({ isActive }) =>
  `rounded-full px-5 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-[#7A2432] text-white' : 'text-slate-500 hover:text-slate-800'}`;

export function TextSwitch() {
  return (
    <nav aria-label="Режим текст-моментов" className="self-center inline-flex gap-1 rounded-full bg-slate-200/70 p-1">
      <NavLink to="/" className={() => item({ isActive: !window.location.pathname.includes('antiplagiat') })}>Генерация</NavLink>
      <NavLink to="/antiplagiat" className={item}>Антиплагиат</NavLink>
    </nav>
  );
}
