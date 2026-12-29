import { unzipSync, strFromU8 } from 'fflate';

const N = 4;
const CLICHES = ['в современном мире', 'на сегодняшний день', 'в настоящее время', 'не секрет что', 'следует отметить', 'необходимо отметить', 'стоит отметить', 'таким образом', 'в заключение', 'играет важную роль', 'является актуальной', 'подводя итог', 'в рамках данной', 'широкий спектр', 'неотъемлемой частью'];

const tokens = (text) =>
  [...text.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0].toLowerCase().replace(/ё/g, 'е'), from: m.index, to: m.index + m[0].length }));
const gram = (list, i) => list.slice(i, i + N).map((t) => t.w).join(' ');
const percent = (part, all) => (all ? Math.round((part / all) * 100) : 0);

const HEADING = /^[ \t]*(?:список[ \t]+(?:использованн\S+[ \t]+)?(?:литератур|источник)[^\n]{0,60}|библиографическ\S+[ \t]+список|литература)[ \t]*$/gim;
const KEYWORDS = /министерств|университет|институт|академи|колледж|кафедр|факультет/i;

// Границы служебных частей: титульный лист, список литературы и приложения
export function layout(text) {
  // Титульник кончается строкой с годом (город рядом или строкой выше), а до неё есть «университет», «кафедра» и т. п.
  const head = text.slice(0, 4000);
  const year = /^[ \t]*(?:(?:г\.[ \t]*)?[А-ЯЁ][А-ЯЁа-яё-]+[ \t,.–—-]*)?20\d\d(?:[ \t]*(?:г\.?|год))?[ \t]*$/m.exec(head);
  const titleEnd = year && KEYWORDS.test(head.slice(0, year.index)) ? year.index + year[0].length : 0;
  const heading = [...text.matchAll(HEADING)].pop();
  const bibStart = heading ? heading.index : text.length;
  const appendix = /^[ \t]*приложени[ея][^\n]{0,40}$/im.exec(text.slice(bibStart));
  const bibEnd = appendix ? bibStart + appendix.index : text.length;
  return { titleEnd, bibStart, bibEnd, bibBody: heading ? heading.index + heading[0].length : null };
}

export function checkRefs(text) {
  const { titleEnd, bibStart, bibEnd, bibBody } = layout(text);
  if (bibBody === null) return { found: false };
  const entries = text.slice(bibBody, bibEnd).split('\n').map((l) => l.trim()).filter((l) => l.length >= 15);
  const numbers = entries.map((line, i) => Number(/^\[?(\d{1,3})[\].)]/.exec(line)?.[1]) || i + 1);
  const cited = new Set();
  const body = text.slice(titleEnd, bibStart);
  for (const match of body.matchAll(/\[(\d{1,3}(?:\s*[-–,;]\s*\d{1,3})*)(?:\s*[,;]?\s*[сСcp]\.[^\]]*)?\]/g)) {
    for (const piece of match[1].split(/[,;]/)) {
      const [from, to = from] = piece.split(/[-–]/).map(Number);
      for (let n = from; n <= to && n - from < 100; n += 1) cited.add(n);
    }
  }
  return {
    found: true,
    total: entries.length,
    cited: cited.size,
    missing: [...cited].filter((n) => !numbers.includes(n)).sort((x, y) => x - y),
    unused: numbers.filter((n) => !cited.has(n)),
  };
}

export function analyze(text, sources = [], { skipService = true, phrases = [] } = {}) {
  const words = tokens(text);
  const skip = [];
  if (skipService) {
    const { titleEnd, bibStart, bibEnd } = layout(text);
    skip.push([0, titleEnd], [bibStart, bibEnd]);
    for (const m of text.matchAll(/«[^«»]{15,600}»|“[^“”]{15,600}”|"[^"\n]{15,600}"/g)) skip.push([m.index, m.index + m[0].length]);
  }
  const marks = words.map((w) => (skip.some(([from, to]) => w.from >= from && w.to <= to) ? 'skip' : null));
  const counted = marks.filter((m) => m !== 'skip').length;

  const known = new Set();
  sources.forEach((source) => {
    const list = tokens(source);
    for (let i = 0; i + N <= list.length; i += 1) known.add(gram(list, i));
  });
  const seen = new Set();
  for (let i = 0; i + N <= words.length; i += 1) {
    if (marks.slice(i, i + N).includes('skip')) continue;
    const key = gram(words, i);
    const type = known.has(key) ? 'source' : seen.has(key) ? 'repeat' : null;
    if (type) for (let j = i; j < i + N; j += 1) if (marks[j] !== 'source') marks[j] = type;
    seen.add(key);
  }
  for (const phrase of phrases) {
    const wanted = tokens(phrase).map((t) => t.w);
    for (let i = 0; i + wanted.length <= words.length; i += 1) {
      if (wanted.every((w, j) => words[i + j].w === w)) wanted.forEach((_, j) => { if (!marks[i + j]) marks[i + j] = 'wiki'; });
    }
  }

  // Куски текста для подсветки: соседние слова одного типа склеиваются
  const parts = [];
  let done = 0;
  for (let i = 0; i < words.length; i += 1) {
    if (!marks[i]) continue;
    let end = i;
    while (marks[end + 1] === marks[i]) end += 1;
    if (words[i].from > done) parts.push({ text: text.slice(done, words[i].from) });
    parts.push({ text: text.slice(words[i].from, words[end].to), type: marks[i] });
    done = words[end].to;
    i = end;
  }
  parts.push({ text: text.slice(done) });

  const plain = ` ${words.filter((_, i) => marks[i] !== 'skip').map((t) => t.w).join(' ')} `;
  const cliches = CLICHES.map((phrase) => ({ phrase, count: plain.split(` ${phrase} `).length - 1 })).filter((c) => c.count);

  return {
    words: counted,
    skipped: words.length - counted,
    matched: percent(marks.filter((m) => m === 'source').length, counted),
    repeated: percent(marks.filter((m) => m === 'repeat').length, counted),
    cliches,
    compared: sources.length,
    parts,
  };
}

async function readPdf(file) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const { items } = await (await doc.getPage(n)).getTextContent();
    pages.push(items.map((item) => item.str + (item.hasEOL ? '\n' : '')).join(''));
  }
  const text = pages.join('\n');
  if (!text.trim()) throw new Error('В PDF нет текста: похоже, это скан');
  return text;
}

export async function readText(file) {
  const name = file.name.toLowerCase();
  if (file.size > 10 * 1024 * 1024) throw new Error('Файл больше 10 МБ');
  if (name.endsWith('.txt') || name.endsWith('.md')) return file.text();
  if (name.endsWith('.pdf')) return readPdf(file);
  if (!name.endsWith('.docx')) throw new Error('Читаю только .docx, .pdf и .txt');
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => f.name === 'word/document.xml' });
  const xml = new DOMParser().parseFromString(strFromU8(files['word/document.xml']), 'application/xml');
  // Переносы и табуляции внутри абзаца сохраняем, иначе «Москва» и «2026» слипаются
  const piece = { 'w:t': (n) => n.textContent, 'w:br': () => '\n', 'w:cr': () => '\n', 'w:tab': () => ' ' };
  return [...xml.getElementsByTagName('w:p')]
    .map((p) => [...p.getElementsByTagName('*')].map((n) => piece[n.tagName]?.(n) ?? '').join(''))
    .join('\n');
}

const HIDDEN = /[\u00AD\u180E\u200B-\u200F\u202A-\u202F\u2060-\u2064\uFEFF\u{E0000}-\u{E007F}]/gu;

export function findHidden(text) {
  const codes = {};
  for (const [char] of text.matchAll(HIDDEN)) {
    const code = `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
    codes[code] = (codes[code] || 0) + 1;
  }
  // Слова, где смешаны русские и латинские буквы (частая подмена «о», «а», «е»)
  const mixed = (text.replace(HIDDEN, '').match(/[\p{L}]+/gu) || []).filter((w) => /[а-яё]/i.test(w) && /[a-z]/i.test(w));
  return { codes: Object.entries(codes), mixed };
}

export const stripHidden = (text) => text.replace(HIDDEN, '');

const WIKIS = [['wikipedia', 'Википедия'], ['wikisource', 'Викитека'], ['wikibooks', 'Викиучебник'], ['wikiversity', 'Викиверситет'], ['wikiquote', 'Викицитатник'], ['wikinews', 'Викиновости']];

// Бесплатный поиск дословных совпадений в шести русских вики: до 30 фраз из разных мест текста
export async function searchWikipedia(text, onStep) {
  const clean = stripHidden(text);
  const { titleEnd, bibStart } = layout(clean);
  const all = clean
    .slice(titleEnd, bibStart)
    .split(/[.!?\n]+/)
    .map((s) => s.match(/[\p{L}\p{N}-]+/gu) || [])
    .filter((w) => w.length >= 6)
    .map((w) => w.slice(0, 8).join(' '));
  const step = Math.max(1, all.length / 30);
  const phrases = Array.from({ length: Math.min(30, all.length) }, (_, i) => all[Math.floor(i * step)]);
  const found = [];
  const failed = new Set();
  for (const [index, phrase] of phrases.entries()) {
    onStep?.(index + 1, phrases.length);
    const query = new URLSearchParams({ action: 'query', list: 'search', format: 'json', origin: '*', srlimit: '1', srsearch: `"${phrase}"` });
    const answers = await Promise.allSettled(
      WIKIS.map(async ([host, site]) => {
        const response = await fetch(`https://ru.${host}.org/w/api.php?${query}`);
        if (!response.ok) throw new Error(site);
        const [hit] = (await response.json()).query.search;
        return hit && { phrase, site, title: hit.title, url: `https://ru.${host}.org/?curid=${hit.pageid}` };
      }),
    );
    answers.forEach((a, i) => { if (a.status === 'rejected') failed.add(WIKIS[i][1]); });
    if (answers.every((a) => a.status === 'rejected')) throw new Error('wiki');
    const hit = answers.find((a) => a.value)?.value;
    if (hit) found.push(hit);
  }
  return { checked: phrases.length, found, failed: [...failed] };
}
