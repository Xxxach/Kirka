import { TextSwitch } from './components/TextSwitch';
import { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation, Navigate } from 'react-router-dom';
import { TextPage } from './pages/TextPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Header } from './components/Header';
import { useAdBlockDetector } from './hooks/useAdBlockDetector';
import { CookieNotice } from './components/CookieNotice';
import { SiteFooter } from './components/SiteFooter';
import { trackHit } from './analytics';
import { modeForPath, modeOptions, modePath, isTextPathname, normalizePath } from './data/textModes';
import { toolSeo } from './data/toolSeo.js';

const loadPhotoPage = () =>
  import('./pages/PhotoPage').then((m) => ({ default: m.PhotoPage }));
const loadKodPage = () =>
  import('./pages/KodPage').then((m) => ({ default: m.KodPage }));
const loadFilePage = () =>
  import('./pages/FilePage').then((m) => ({ default: m.FilePage }));
const loadChislaPage = () =>
  import('./pages/ChislaPage').then((m) => ({ default: m.ChislaPage }));

const loadPrivacyPage = () =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }));
const loadShareDialog = () => import('./components/ShareDialog');

const PhotoPage = lazy(loadPhotoPage);
const loadAntiplagiatPage = () => import('./pages/AntiplagiatPage');
const AntiplagiatPage = lazy(loadAntiplagiatPage);
const PrivacyPage = lazy(loadPrivacyPage);
const KodPage = lazy(loadKodPage);
const FilePage = lazy(loadFilePage);
const ChislaPage = lazy(loadChislaPage);

// Подпапка, в которой лежит сайт (на GitHub Pages — /Kirka). Для корня будет '/'.
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

// Заголовок вкладки для каждой страницы (в Метрике тоже будут понятные названия).
const PAGE_TITLES = {
  ...Object.fromEntries(modeOptions.map((mode) => [modePath(mode.value), mode.title])),
  '/photo-page': toolSeo['photo-page'].title,
  '/kod-page': toolSeo['kod-page'].title,
  '/file-page': toolSeo['file-page'].title,
  '/chisla-page': toolSeo['chisla-page'].title,
  '/': 'Проверка на антиплагиат онлайн бесплатно — Kirka (Кирка)',
  '/privacy': 'Политика конфиденциальности — Kirka',
};

// SPA: Метрика сама видит только первую загрузку, поэтому каждый переход
// между страницами отправляем как отдельный просмотр.
function RouteTracker() {
  const location = useLocation();
  useEffect(() => {
    const path = normalizePath(location.pathname);
    document.title = PAGE_TITLES[path] ?? 'Страница не найдена — Kirka';

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      if (!description.dataset.default) description.dataset.default = description.content;
      const mode = modeForPath(path);
      description.content =
        mode && path !== '/' ? mode.description : description.dataset.default;
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      if (!canonical.dataset.base) canonical.dataset.base = canonical.href;
      const known = path === '/' || path in PAGE_TITLES;
      canonical.href = known && path !== '/' ? `${new URL(canonical.dataset.base).origin}${path}/` : canonical.dataset.base;
    }
    trackHit(window.location.href, document.title);
  }, [location.pathname, location.search]);
  return null;
}

function TextRoute() {
  const { pathname } = useLocation();
  return isTextPathname(pathname) ? <TextPage /> : <NotFoundPage />;
}

function App() {
  const adBlocked = useAdBlockDetector();

  useEffect(() => {
    // Тихо докачиваем остальные страницы, когда браузер свободен
    // (после первой отрисовки, вне ввода/анимаций) — чтобы переход
    // на "Фото"/"Код" был мгновенным, а не тормозил первую загрузку.
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;

    const id = idle(() => {
      loadAntiplagiatPage();
      loadPhotoPage();
      loadKodPage();
      loadFilePage();
      loadChislaPage();
      loadPrivacyPage();
      loadShareDialog();
    });

    return () => cancelIdle(id);
  }, []);

  useEffect(() => {
    const keepPage = (e) => {
      if (Array.from(e.dataTransfer?.types || []).includes('Files')) e.preventDefault();
    };
    window.addEventListener('dragover', keepPage);
    window.addEventListener('drop', keepPage);
    return () => {
      window.removeEventListener('dragover', keepPage);
      window.removeEventListener('drop', keepPage);
    };
  }, []);

  if (adBlocked) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm px-6">
        <div className="max-w-sm text-center bg-white rounded-3xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-slate-800 mb-2">
            Обнаружен блокировщик рекламы
          </h2>
          <p className="text-sm text-slate-500 mb-5">
            Сайт бесплатный только благодаря рекламе. Отключи AdBlock для этого
            сайта и обнови страницу.
          </p>
          <button
            className="bg-[#7A2432] hover:bg-[#5c1c28] rounded-full text-white px-8 py-2.5 transition-colors"
            onClick={() => window.location.reload()}
          >
            Я отключил, обновить
          </button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <RouteTracker />
      <Header />
      <TextSwitch />
      <Suspense fallback={null}>
        <Routes>
          <Route index element={<AntiplagiatPage />} />
          <Route path="antiplagiat" element={<Navigate to="/" replace />} />
          <Route path="photo-page" element={<PhotoPage />} />
          <Route path="kod-page" element={<KodPage />} />
          <Route path="file-page" element={<FilePage />} />
          <Route path="chisla-page" element={<ChislaPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="*" element={<TextRoute />} />
        </Routes>
      </Suspense>
      <SiteFooter />
      <CookieNotice />
    </BrowserRouter>
  );
}

export default App;
