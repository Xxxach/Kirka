import { unzipSync, strFromU8 } from 'fflate';

const N = 4;
const CLICHES = ['в современном мире', 'на сегодняшний день', 'в настоящее время', 'не секрет что', 'следует отметить', 'необходимо отметить', 'стоит отметить', 'таким образом', 'в заключение', 'играет важную роль', 'является актуальной', 'подводя итог', 'в рамках данной', 'широкий спектр', 'неотъемлемой частью'];

const tokens = (text) =>
  [...text.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0].toLowerCase().replace(/ё/g, 'е'), from: m.index, to: m.index + m[0].length }));
const gram = (list, i) => list.slice(i, i + N).map((t) => t.w).join(' ');
const percent = (part, all) => (all ? Math.round((part / all) * 100) : 0);

export function analyze(text, sources = []) {
  const words = tokens(text);
  const known = new Set();
  sources.forEach((source) => {
    const list = tokens(source);
    for (let i = 0; i + N <= list.length; i += 1) known.add(gram(list, i));
  });

  const marks = words.map(() => null);
  const seen = new Set();
  for (let i = 0; i + N <= words.length; i += 1) {
    const key = gram(words, i);
    const type = known.has(key) ? 'source' : seen.has(key) ? 'repeat' : null;
    if (type) for (let j = i; j < i + N; j += 1) if (marks[j] !== 'source') marks[j] = type;
    seen.add(key);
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

  const plain = ` ${words.map((t) => t.w).join(' ')} `;
  const cliches = CLICHES.map((phrase) => ({ phrase, count: plain.split(` ${phrase} `).length - 1 })).filter((c) => c.count);

  return {
    words: words.length,
    matched: percent(marks.filter((m) => m === 'source').length, words.length),
    repeated: percent(marks.filter((m) => m === 'repeat').length, words.length),
    cliches,
    compared: sources.length,
    parts,
  };
}

export async function readText(file) {
  const name = file.name.toLowerCase();
  if (file.size > 10 * 1024 * 1024) throw new Error('Файл больше 10 МБ');
  if (name.endsWith('.txt') || name.endsWith('.md')) return file.text();
  if (!name.endsWith('.docx')) throw new Error('Пока читаю только .docx и .txt');
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => f.name === 'word/document.xml' });
  const xml = new DOMParser().parseFromString(strFromU8(files['word/document.xml']), 'application/xml');
  return [...xml.getElementsByTagName('w:p')]
    .map((p) => [...p.getElementsByTagName('w:t')].map((t) => t.textContent).join(''))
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

// Бесплатный поиск дословных совпадений в русской Википедии: до 12 фраз из разных мест текста
export async function searchWikipedia(text) {
  const all = stripHidden(text)
    .split(/[.!?\n]+/)
    .map((s) => s.match(/[\p{L}\p{N}-]+/gu) || [])
    .filter((w) => w.length >= 6)
    .map((w) => w.slice(0, 8).join(' '));
  const step = Math.max(1, all.length / 12);
  const phrases = Array.from({ length: Math.min(12, all.length) }, (_, i) => all[Math.floor(i * step)]);
  const found = [];
  for (const phrase of phrases) {
    const query = new URLSearchParams({ action: 'query', list: 'search', format: 'json', origin: '*', srlimit: '1', srsearch: `"${phrase}"` });
    const response = await fetch(`https://ru.wikipedia.org/w/api.php?${query}`);
    if (!response.ok) throw new Error('wiki');
    const [hit] = (await response.json()).query.search;
    if (hit) found.push({ phrase, title: hit.title, url: `https://ru.wikipedia.org/?curid=${hit.pageid}` });
  }
  return { checked: phrases.length, found };
}
