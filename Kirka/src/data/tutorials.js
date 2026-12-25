import { isTextPathname, normalizePath } from './textModes';

// Для каких страниц есть туториал: все Текст-моменты и Числа-моменты (остальным понятно без него)
export function tutorialForPath(pathname) {
  if (normalizePath(pathname) === '/chisla-page') return 'chisla';
  if (isTextPathname(pathname)) return 'text';
  return null;
}

// Подписи шагов: коротко, чтобы читались за секунду. Картинки шагов рисуются в TutorialScenes.jsx
export const TUTORIALS = {
  text: {
    title: 'Как пользоваться Текст-моментами',
    steps: [
      { caption: 'Выбери, что нужно написать', hint: 'Резюме, письмо, поздравление, пост и другое' },
      { caption: 'Заполни пару полей', hint: 'Всё на выбор, печатать много не надо' },
      { caption: 'Нажми «Генерировать»', hint: 'Не подошло? Жми «Короче», «Проще» или «Ещё вариант»' },
    ],
  },
  chisla: {
    title: 'Как считать калории без граммов',
    steps: [
      { caption: 'Нажми на продукт', hint: 'Или найди его через поиск' },
      { caption: 'Выбери порцию «на глаз»', hint: 'Ложка, ломтик, стакан: граммы знать не нужно' },
      { caption: 'Смотри итог и добавляй ещё', hint: 'Калории и БЖУ считаются сами, итог растёт с каждым продуктом' },
      { caption: 'Собери стол и покажи друзьям', hint: '«Посмотреть стол» рисует красивую картинку тарелки: сохрани её или отправь' },
    ],
  },
};

export const STEP_MS = 4200;
