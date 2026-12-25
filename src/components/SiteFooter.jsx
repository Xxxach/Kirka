import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Fold, Chevron } from './Fold';
import { Logo, BetkaMetka } from './Logo';
import { modeGroups, modePath } from '../data/textModes';
import { TELEGRAM_NEWS_URL } from '../data/links';
import { trackGoal } from '../analytics';

const toolLinks = [
  { to: '/photo-page', label: 'Фото-моменты: сжатие и улучшение' },
  { to: '/kod-page', label: 'Код-моменты: перевод кода' },
  { to: '/file-page', label: 'Файл-моменты: конвертер файлов' },
  { to: '/chisla-page', label: 'Числа-моменты: калькулятор калорий' },
];

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

function FooterLink({ to, children }) {
  return (
    <li>
      <Link to={to} onClick={toTop} className="footer-link">
        {children}
      </Link>
    </li>
  );
}

function FooterColumn({ title, open, onToggle, children }) {
  const id = useId();
  return (
    <div>
      <button
        type="button"
        className="footer-head"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
      >
        <span>{title}</span>
        <Chevron open={open} className="footer-chev" />
      </button>
      <Fold open={open}>
        <ul id={id}>{children}</ul>
      </Fold>
    </div>
  );
}

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  const footerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(
      () => footerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }),
      420,
    );
    return () => clearTimeout(timer);
  }, [open]);

  const toggle = () => setOpen((value) => !value);

  return (
    <footer ref={footerRef} className="page-shell page-shell-tight pb-5 pt-8">
      <div className="site-footer">
        <div className="site-footer-brand">
          <div className="flex items-center gap-2.5">
            <Logo className="h-8" />
            <BetkaMetka />
          </div>
          <p>Бесплатный ИИ-сервис: Текст-моменты, Код-моменты, Фото-моменты, Файл-моменты и Числа-моменты. Без регистрации.</p>
        </div>
        <nav className="site-footer-grid" aria-label="Все разделы">
          {modeGroups.map((group) => (
            <FooterColumn key={group.label} title={group.label} open={open} onToggle={toggle}>
              {group.options.map((option) => (
                <FooterLink key={option.value} to={modePath(option.value)}>
                  {option.label}
                </FooterLink>
              ))}
            </FooterColumn>
          ))}
          <FooterColumn title="Другие моменты" open={open} onToggle={toggle}>
            {toolLinks.map((item) => (
              <FooterLink key={item.to} to={item.to}>
                {item.label}
              </FooterLink>
            ))}
          </FooterColumn>
        </nav>
        <div className="site-footer-bottom">
          <span>© 2026 Kirka</span>
          <span>Разработчик: Оганнисян Хачик</span>
          {TELEGRAM_NEWS_URL && (
            <a
              href={TELEGRAM_NEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link inline-flex items-center gap-1.5"
              onClick={() => trackGoal('tg_channel_click')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M21.4 3.6 2.8 10.8c-1.3.5-1.3 1.300-.2 1.600l4.700 1.500 1.800 5.500c.2.600.4.800.9.800.4 0 .6-.2.900-.5l2.200-2.100 4.600 3.400c.8.500 1.500.2 1.700-.8l3-14.200c.3-1.200-.5-1.800-1.500-1.400ZM9 13.700l8.500-5.400c.4-.3.800-.1.500.2l-7 6.300-.3 3-1.700-4.100Z" />
              </svg>
              Новости в Telegram
            </a>
          )}
          <Link to="/privacy" onClick={toTop} className="footer-link">
            Политика конфиденциальности
          </Link>
        </div>
      </div>
    </footer>
  );
}
