import { analyze } from '../lib/antiplagiat';

const count = (parts, type) => parts.filter((p) => p.type === type).reduce((n, p) => n + (p.text.match(/[\p{L}\p{N}]+/gu)?.length || 0), 0);

// Краткая справка на одну страницу: что проверяли, доли и где нашлись совпадения
export function AntiSummary({ text, fileName, sources, result, wiki, skipService }) {
  const total = result.words + result.skipped || 1;
  const share = (words) => Math.round((words / total) * 100);
  const borrowed = share(count(result.parts, 'source') + count(result.parts, 'wiki'));
  const repeated = share(count(result.parts, 'repeat'));
  const skipped = share(result.skipped);
  const bars = [
    ['Найдено в источниках и поиском', borrowed, '#e11d48'],
    ['Повторы внутри работы', repeated, '#f59e0b'],
    ['Не учитывалось (служебные части и цитаты)', skipped, '#94a3b8'],
    ['Совпадений не найдено', Math.max(0, 100 - borrowed - repeated - skipped), '#0d9488'],
  ];
  const rows = [
    ...sources.map((s) => ({ key: s.name, name: s.name, where: 'загруженный файл', size: `${analyze(text, [s.text], { skipService }).matched}% текста` })),
    ...(wiki?.found || []).map((f) => ({ key: f.phrase, name: f.title, where: f.site, url: f.url, size: `«${f.phrase}»` })),
  ];
  const info = [
    ['Документ', fileName || 'вставленный текст'],
    ['Дата проверки', new Date().toLocaleString('ru-RU')],
    ['Объём', `${total} слов, ${text.length} знаков`],
    ['Что проверено', `повторы, штампы, скрытые знаки; файлов-источников: ${sources.length}; бесплатный поиск: ${wiki?.found ? `${wiki.checked} фраз по вики-сайтам` : 'не проводился'}`],
  ];

  return (
    <article id="report" aria-label="Справка" className="flex flex-col gap-4 rounded-2xl border border-slate-300 p-5 text-sm text-slate-700">
      <header className="border-b-4 border-[#7A2432] pb-2">
        <p className="text-xs font-bold tracking-widest text-[#7A2432]">KIRKA</p>
        <h2 className="text-xl font-bold text-slate-800">Справка о проверке текста</h2>
      </header>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {info.map(([label, value]) => (
          <div key={label} className="contents"><dt className="text-slate-500">{label}</dt><dd className="break-words">{value}</dd></div>
        ))}
      </dl>
      <div className="keep flex h-6 overflow-hidden rounded-full" role="img" aria-label={bars.map(([l, v]) => `${l}: ${v}%`).join(', ')}>
        {bars.map(([label, value, color]) => <span key={label} className="keep" style={{ width: `${value}%`, backgroundColor: color }} />)}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {bars.map(([label, value, color]) => (
          <li key={label} className="flex items-center gap-2">
            <span className="keep h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
            <b className="text-slate-800">{value}%</b> {label}
          </li>
        ))}
      </ul>
      {rows.length > 0 && (
        <table className="w-full table-fixed text-left text-xs">
          <thead><tr className="border-b border-slate-300 text-slate-500"><th className="w-[35%] py-1">Источник</th><th className="w-[20%]">Откуда</th><th>Совпадение</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-slate-200 align-top">
                <td className="break-words py-1">{row.url ? <a className="underline" href={row.url} target="_blank" rel="noopener noreferrer">{row.name}</a> : row.name}</td>
                <td>{row.where}</td>
                <td className="break-words">{row.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="text-xs text-slate-500">Это автоматическая проверка сайта kirka-ai.ru, а не отчёт «Антиплагиат.ВУЗ». Весь интернет и базы вузов не проверялись, поэтому отсутствие совпадений не доказывает оригинальность.</p>
    </article>
  );
}
