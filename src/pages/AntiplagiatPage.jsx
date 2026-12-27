import { useState } from 'react';
import { analyze, findHidden, readText, searchWikipedia, stripHidden } from '../lib/antiplagiat';

const BOX = 'w-full rounded-2xl border border-slate-300 bg-transparent p-4 text-sm text-slate-800 outline-none focus:border-[#7A2432]';
const MARK = { source: 'bg-rose-300/60', repeat: 'bg-amber-300/60' };

function FilePick({ multiple, onFiles }) {
  const [names, setNames] = useState('');
  return (
    <span className="mt-2 flex flex-wrap items-center gap-3">
      <input
        type="file"
        multiple={multiple}
        accept=".docx,.txt,.md"
        className="peer sr-only"
        onChange={(e) => {
          if (!e.target.files.length) return;
          setNames([...e.target.files].map((f) => f.name).join(', '));
          onFiles(e.target.files);
        }}
      />
      <span className="cursor-pointer rounded-full border border-[#7A2432] px-5 py-2 text-sm font-semibold text-[#7A2432] transition hover:bg-[#7A2432] hover:text-white active:scale-95 peer-focus-visible:ring-2">
        {multiple ? 'Выбрать файлы' : 'Выбрать файл'}
      </span>
      <span className="text-sm font-normal text-slate-500">{names || 'пока не выбрано'}</span>
    </span>
  );
}

export default function AntiplagiatPage() {
  const [text, setText] = useState('');
  const [sources, setSources] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [wiki, setWiki] = useState(null);
  const hidden = result && findHidden(text);
  const hiddenCount = hidden ? hidden.codes.reduce((sum, [, n]) => sum + n, 0) : 0;

  const checkWiki = async () => {
    setWiki({ loading: true, text });
    try {
      setWiki({ ...(await searchWikipedia(text)), text });
    } catch {
      setWiki({ failed: true, text });
    }
  };

  const load = async (files, done) => {
    try {
      done(await Promise.all([...files].map(readText)));
      setError('');
      setResult(null);
    } catch (e) {
      setError(e.message || 'Не получилось прочитать файл');
    }
  };

  const cards = result && [
    ['Совпало с источниками', result.compared ? `${result.matched}%` : 'нет источников'],
    ['Повторы внутри работы', `${result.repeated}%`],
    ['Шаблонные фразы', result.cliches.reduce((sum, c) => sum + c.count, 0)],
  ];

  const download = () => {
    const lines = [
      'Отчёт Kirka (не является отчётом «Антиплагиат.ВУЗ», проверка по всему интернету не выполнялась)',
      `Слов: ${result.words}`,
      ...cards.map(([label, value]) => `${label}: ${value}`),
      `Невидимые знаки: ${hiddenCount}`,
      `Смешанные слова: ${hidden.mixed.join(', ') || 'нет'}`,
      ...result.cliches.map((c) => `- «${c.phrase}»: ${c.count}`),
      '',
      'Совпавшие и повторяющиеся фрагменты:',
      ...result.parts.filter((p) => p.type).map((p) => `[${p.type === 'source' ? 'источник' : 'повтор'}] ${p.text}`),
    ];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    link.download = 'otchet-kirka.txt';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className="page-shell ym-hide-content ym-disable-keys text-mode flex flex-col gap-4 pb-4">
      <h1 className="text-2xl font-bold text-slate-800">Проверка работы перед сдачей</h1>
      <p className="text-sm text-slate-500">
        Бесплатно и без лимита. Ищет повторы, штампы, невидимые знаки и совпадения с твоими источниками прямо в браузере. Кнопка «Найти в Википедии» отправляет туда отдельные фразы из текста. Весь интернет не проверяется, и процент в вузе может быть другим.
      </p>

      <label className="text-sm font-semibold text-slate-600">
        Твоя работа (.docx, .txt или вставь текст)
        <FilePick onFiles={(files) => load(files, ([t]) => setText(t || ''))} />
      </label>
      <textarea className={BOX} rows={10} value={text} aria-label="Текст работы" placeholder="Вставь текст сюда" onChange={(e) => { setText(e.target.value); setResult(null); }} />

      <label className="text-sm font-semibold text-slate-600">
        Источники, откуда брал материал (можно несколько файлов)
        <FilePick multiple onFiles={(files) => load(files, setSources)} />
      </label>

      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!text.trim()} className="rounded-full bg-[#7A2432] px-7 py-3 text-sm font-semibold text-white disabled:opacity-40" onClick={() => setResult(analyze(stripHidden(text), sources.map(stripHidden)))}>
          Проверить
        </button>
        <button type="button" disabled={!text.trim() || wiki?.loading} className="rounded-full border border-[#7A2432] px-7 py-3 text-sm font-semibold text-[#7A2432] disabled:opacity-40" onClick={checkWiki}>
          {wiki?.loading ? 'Ищу…' : 'Найти в Википедии'}
        </button>
        <button type="button" disabled className="rounded-full border border-slate-300 px-7 py-3 text-sm font-semibold text-slate-500">
          Поиск по интернету: платно, скоро
        </button>
      </div>

      {wiki && !wiki.loading && wiki.text === text && (
        <section aria-label="Википедия" className="flex flex-col gap-1 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            {wiki.failed ? 'Википедия не ответила, попробуй ещё раз' : wiki.checked ? `Википедия: найдено ${wiki.found.length} из ${wiki.checked} проверенных фраз` : 'Нужны предложения хотя бы из 6 слов'}
          </p>
          {wiki.found?.map((f) => (
            <p key={f.phrase}>«{f.phrase}» в статье <a className="underline" href={f.url} target="_blank" rel="noopener noreferrer">{f.title}</a></p>
          ))}
        </section>
      )}

      {result && (
        <section aria-label="Отчёт" className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {cards.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-300 p-4">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-600">
            {hiddenCount ? `Невидимые и особые знаки: ${hiddenCount} (${hidden.codes.map(([c, n]) => `${c} × ${n}`).join(', ')}). ` : 'Невидимых знаков не найдено. '}
            {hidden.mixed.length > 0 && `Слова со смесью русских и латинских букв: ${hidden.mixed.slice(0, 10).join(', ')}. `}
            {(hiddenCount > 0 || hidden.mixed.length > 0) && 'Это не доказывает, что писал ИИ: такое остаётся и после копирования из Word или с сайтов.'}
          </p>
          {result.cliches.length > 0 && (
            <p className="text-sm text-slate-600">Замени или убери: {result.cliches.map((c) => `«${c.phrase}» (${c.count})`).join(', ')}</p>
          )}
          <div className={`${BOX} max-h-96 overflow-y-auto whitespace-pre-wrap leading-7`}>
            {result.parts.map((p, i) => (p.type ? <mark key={i} className={`${MARK[p.type]} text-inherit`}>{p.text}</mark> : p.text))}
          </div>
          <p className="text-xs text-slate-500">Розовым: совпадения с источниками. Жёлтым: повторы.</p>
          <button type="button" className="self-start rounded-full border border-slate-300 px-6 py-2 text-sm text-slate-700" onClick={download}>Скачать отчёт</button>
        </section>
      )}
    </main>
  );
}
