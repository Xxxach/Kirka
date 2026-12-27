import { useState } from 'react';
import { AntiSummary } from '../components/AntiSummary';
import { analyze, checkRefs, findHidden, readText, searchWikipedia, stripHidden } from '../lib/antiplagiat';

const BOX = 'w-full rounded-2xl border border-slate-300 bg-transparent p-4 text-sm text-slate-800 outline-none focus:border-[#7A2432]';
const MARK = { source: 'bg-rose-300/60', repeat: 'bg-amber-300/60', wiki: 'bg-sky-300/60', skip: 'bg-transparent opacity-50' };

function FilePick({ multiple, onFiles }) {
  const [names, setNames] = useState('');
  return (
    <span className="mt-2 flex flex-wrap items-center gap-3">
      <input
        type="file"
        multiple={multiple}
        accept=".docx,.pdf,.txt,.md"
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
  const [other, setOther] = useState('');
  const [fileName, setFileName] = useState('');
  const [brief, setBrief] = useState(false);
  const [checked, setChecked] = useState(false);
  const [skipService, setSkipService] = useState(true);
  const [error, setError] = useState('');
  const [wiki, setWiki] = useState(null);
  const found = wiki && !wiki.loading && wiki.found && wiki.text === text ? wiki.found : [];
  const result = checked ? analyze(stripHidden(text), sources.map((s) => stripHidden(s.text)), { skipService, phrases: found.map((f) => f.phrase) }) : null;
  const refs = result && checkRefs(stripHidden(text));
  const list = (numbers) => numbers.map((n) => `[${n}]`).join(', ');
  const refNotes = !refs ? [] : !refs.found
    ? ['Список литературы не найден: нужен заголовок вроде «Список литературы».']
    : [
        `Источников в списке: ${refs.total}, номеров в тексте: ${refs.cited}.`,
        ...(refs.missing.length ? [`Есть ссылка в тексте, но нет в списке: ${list(refs.missing)}.`] : []),
        ...(refs.unused.length ? [`Есть в списке, но нет ссылки в тексте: ${list(refs.unused)}.`] : []),
      ];
  const pair = result && other ? analyze(stripHidden(text), [stripHidden(other)], { skipService }) : null;
  const common = pair ? pair.parts.filter((p) => p.type === 'source').sort((a, b) => b.text.length - a.text.length) : [];
  const hidden = result && findHidden(text);
  const hiddenCount = hidden ? hidden.codes.reduce((sum, [, n]) => sum + n, 0) : 0;

  const checkWiki = async () => {
    setWiki({ loading: true, text });
    try {
      const answer = await searchWikipedia(text, (step, total) => setWiki({ loading: true, text, step, total }));
      setWiki({ ...answer, text });
      setChecked(true);
    } catch {
      setWiki({ error: true, text });
    }
  };

  const load = async (files, done) => {
    try {
      done(await Promise.all([...files].map(readText)));
      setError('');
      setChecked(false);
    } catch (e) {
      setError(e.message || 'Не получилось прочитать файл');
    }
  };

  const cards = result && [
    ['Совпало с источниками', result.compared ? `${result.matched}%` : 'нет источников'],
    ['Повторы внутри работы', `${result.repeated}%`],
    ['Шаблонные фразы', result.cliches.reduce((sum, c) => sum + c.count, 0)],
  ];

  return (
    <main className="page-shell ym-hide-content ym-disable-keys text-mode flex flex-col gap-4 pb-4">
      <h1 className="text-2xl font-bold text-slate-800">Проверка работы перед сдачей</h1>
      <p className="text-sm text-slate-500">
        Бесплатно и без лимита. Ищет повторы, штампы, невидимые знаки и совпадения с твоими источниками прямо в браузере. Кнопка «Найти в вики» отправляет отдельные фразы в Википедию, Викитеку, Викиучебник и Викиверситет. Весь интернет не проверяется, и процент в вузе может быть другим.
      </p>

      <label className="text-sm font-semibold text-slate-600">
        Твоя работа (.docx, .pdf, .txt или вставь текст)
        <FilePick onFiles={(files) => load(files, ([t]) => { setText(t || ''); setFileName(files[0].name); })} />
      </label>
      <textarea className={BOX} rows={10} value={text} aria-label="Текст работы" placeholder="Вставь текст сюда" onChange={(e) => { setText(e.target.value); setFileName(''); setChecked(false); }} />

      <label className="text-sm font-semibold text-slate-600">
        Источники, откуда брал материал (можно несколько файлов)
        <FilePick multiple onFiles={(files) => load(files, (texts) => setSources(texts.map((t, i) => ({ name: files[i].name, text: t }))))} />
      </label>

      <label className="text-sm font-semibold text-slate-600">
        Сравнить с другой работой, например одногруппника (по желанию)
        <FilePick onFiles={(files) => load(files, ([t]) => setOther(t || ''))} />
      </label>

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={skipService} onChange={(e) => setSkipService(e.target.checked)} />
        Не считать титульник, список литературы, приложения и цитаты в кавычках
      </label>

      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!text.trim()} className="rounded-full bg-[#7A2432] px-7 py-3 text-sm font-semibold text-white disabled:opacity-40" onClick={() => setChecked(true)}>
          Проверить
        </button>
        <button type="button" disabled={!text.trim() || wiki?.loading} className="rounded-full border border-[#7A2432] px-7 py-3 text-sm font-semibold text-[#7A2432] disabled:opacity-40" onClick={checkWiki}>
          {wiki?.loading ? `Ищу ${wiki.step || 1} из ${wiki.total || '…'}` : 'Найти в вики'}
        </button>
        <button type="button" disabled className="rounded-full border border-slate-300 px-7 py-3 text-sm font-semibold text-slate-500">
          Поиск по интернету: платно, скоро
        </button>
      </div>

      {wiki && !wiki.loading && wiki.text === text && (
        <section aria-label="Вики" className="flex flex-col gap-1 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            {wiki.error ? 'Вики-сайты не ответили, попробуй ещё раз' : wiki.checked ? `Найдено ${wiki.found.length} из ${wiki.checked} проверенных фраз${wiki.failed.length ? `. Не ответили: ${wiki.failed.join(', ')}` : ''}` : 'Нужны предложения хотя бы из 6 слов'}
          </p>
          {wiki.found?.map((f) => (
            <p key={f.phrase}>«{f.phrase}» — {f.site}, <a className="underline" href={f.url} target="_blank" rel="noopener noreferrer">{f.title}</a></p>
          ))}
        </section>
      )}

      {result && (
        <div className="flex flex-wrap gap-2">
          {[['Подробный отчёт', false], ['Справка для преподавателя', true]].map(([label, value]) => (
            <button key={label} type="button" aria-pressed={brief === value} className={`rounded-full border border-[#7A2432] px-5 py-2 text-sm font-semibold ${brief === value ? 'bg-[#7A2432] text-white' : 'text-[#7A2432]'}`} onClick={() => setBrief(value)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {result && brief && (
        <>
          <AntiSummary text={stripHidden(text)} fileName={fileName} sources={sources} result={result} wiki={found.length || (wiki?.found && wiki.text === text) ? wiki : null} skipService={skipService} />
          <button type="button" className="self-start rounded-full border border-slate-300 px-6 py-2 text-sm text-slate-700" onClick={() => window.print()}>Сохранить справку в PDF</button>
        </>
      )}

      {result && !brief && (
        <section id="report" aria-label="Отчёт" className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-slate-800">Отчёт Kirka</h2>
          <p className="text-xs text-slate-500">Слов в подсчёте: {result.words}, исключено: {result.skipped}. Это не отчёт «Антиплагиат.ВУЗ».{found.length > 0 && ` Фрагменты из вики: ${found.length} из ${wiki.checked} проверенных фраз.`}</p>
          {pair && (
            <div className="rounded-2xl border border-slate-300 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-800">Общее с другой работой: {pair.matched}%</p>
              {common.slice(0, 10).map((p, i) => <p key={i} className="mt-1">«{p.text}»</p>)}
              {common.length > 10 && <p className="mt-1">и ещё фрагментов: {common.length - 10}</p>}
            </div>
          )}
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
          <div className="text-sm text-slate-600">{refNotes.map((note) => <p key={note}>{note}</p>)}</div>
          {result.cliches.length > 0 && (
            <p className="text-sm text-slate-600">Замени или убери: {result.cliches.map((c) => `«${c.phrase}» (${c.count})`).join(', ')}</p>
          )}
          <div className={`${BOX} max-h-96 overflow-y-auto whitespace-pre-wrap leading-7`}>
            {result.parts.map((p, i) => (p.type ? <mark key={i} className={`${MARK[p.type]} text-inherit`}>{p.text}</mark> : p.text))}
          </div>
          <p className="text-xs text-slate-500">Розовым: совпадения с источниками. Жёлтым: повторы. Голубым: найдено в вики. Бледным: не считалось.</p>
          <button type="button" className="self-start rounded-full border border-slate-300 px-6 py-2 text-sm text-slate-700" onClick={() => window.print()}>Сохранить отчёт в PDF</button>
        </section>
      )}
    </main>
  );
}
