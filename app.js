(() => {
'use strict';
const $ = s => document.querySelector(s), main = $('#main');
if (typeof DB === 'undefined') { main.innerHTML = '<p class="load">Нет файла data/db.js. Запустите «Обновить архив».</p>'; return; }
const { v: V, r: R, p: P, b: B, topics, cats, books } = DB;
const T = Object.fromEntries(topics.map(t => [t[0], t])), CAT = Object.fromEntries(cats), WHO = { v: 'Владимир Мунтян', w: 'Виктория Мунтян', n: 'Не определено' };
const GEN = { w: 'Женщина', m: 'Мужчина', c: 'Ребёнок', x: 'Без уточнения' };
const KIND = { p: 'О конкретном человеке', o: 'Названа болезнь или орган', c: 'Общая молитва против болезни' };
const FORM = { live: 'трансляция', video: 'видео', short: 'Shorts' };
const SYN = { onko: 'рак онкология опухоль метастазы киста миома', spine: 'спина позвоночник грыжа поясница', joints: 'суставы колени ноги руки артрит артроз кости', heart: 'сердце давление гипертония инфаркт', vessels: 'сосуды инсульт тромб варикоз кровь', diabet: 'диабет сахар инсулин', eyes: 'глаза зрение катаракта глаукома слепота', ears: 'уши слух глухота', head: 'голова мигрень эпилепсия нервы паралич мозг', stomach: 'желудок кишечник гастрит язва живот', liver: 'печень гепатит цирроз', kidneys: 'почки простата мочевой', lungs: 'лёгкие астма бронхи дыхание', thyroid: 'щитовидка горло', skin: 'кожа псориаз аллергия экзема', breast: 'грудь молочная', women: 'бесплодие беременность матка женские', soul: 'депрессия страх тревога душа обида', addict: 'алкоголь наркотики курение зависимость', deliver: 'проклятие бесы порча', family: 'семья брак развод муж жена', finance: 'деньги долги работа финансы', children: 'дети ребёнок сын дочь', virus: 'вич инфекция вирус', speech: 'речь заикание' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tc = s => { s = Math.max(0, s | 0); const h = s / 3600 | 0, m = (s / 60 | 0) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const dt = d => d ? new Date(d + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : 'дата неизвестна';
const url = (v, s) => `https://www.youtube.com/watch?v=${v.id}&t=${s}s`;
const nf = n => n.toLocaleString('ru-RU'), pl = (n, a, b, c) => `${nf(n)} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
// --- поиск: слова сравниваются по основе, ё = е ---
const norm = s => s.toLowerCase().replace(/ё/g, 'е');
const stem = w => { if (w.length < 5) return w; const r = w.replace(/(иями|ями|ами|ого|его|ому|ему|ыми|ими|ость|остью|ении|ение|ения|ению|ая|яя|ую|юю|ой|ей|ые|ие|ый|ий|ых|их|ым|им|ом|ем|ам|ям|ах|ях|ов|ев|ия|ию|ии|ью|ы|и|а|я|у|ю|о|е|ь)$/, ''); return r.length > 2 ? r : w; };
const toks = q => [...new Set((norm(q).match(/[a-zа-я0-9]+/g) || []).filter(w => w.length > 1 || /\d/.test(w)).map(stem))];
const has = (hay, t) => { let i = -1; while ((i = hay.indexOf(t, i + 1)) >= 0) if (i === 0 || !/[a-zа-я0-9]/.test(hay[i - 1])) return true; return false; };
R.forEach((r, i) => { r.i = i; r.a = r.a || 'n'; r.h = norm([r.x, r.tp.map(k => T[k][1] + ' ' + (SYN[k] || '')).join(' '), [...r.g].map(g => GEN[g]).join(' '), WHO[r.a], V[r.v].t, CAT[V[r.v].c]].join(' ')); r.key = V[r.v].id + '-' + r.s; });
P.forEach(p => { p.a = p.a || 'n'; p.h = norm([p.x, p.tp.map(k => T[k][1] + ' ' + (SYN[k] || '')).join(' '), WHO[p.a], V[p.v].t, CAT[V[p.v].c]].join(' ')); });
B.forEach(b => { b.ref = b.b + ' ' + b.c + (b.v ? ':' + b.v + (b.v2 ? '–' + b.v2 : '') : ''); b.h = norm(b.ref + ' ' + b.x + ' ' + V[b.v0 = b.v0 ?? 0].id); });
const byV = new Map(); R.forEach(r => r.p !== 'c' && (byV.get(r.v) || byV.set(r.v, []).get(r.v)).push(r));
const pByV = new Map(); P.forEach(p => (pByV.get(p.v) || pByV.set(p.v, []).get(p.v)).push(p));
const hl = (x, r, tk) => { // подсвечиваем слова запроса, а без запроса — саму болезнь
  const ws = tk && tk.length ? tk : r ? r.tp.flatMap(k => toks(SYN[k] || '')).filter(w => w.length > 2) : [];
  if (!ws.length) return esc(x);
  return x.split(/([А-Яа-яёЁA-Za-z0-9]+)/).map((p, i) => i % 2 && ws.some(w => norm(p).startsWith(w)) ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
};
// --- отметки пользователя ---
const LS = 'slova-znaniya'; let M = {}; try { M = JSON.parse(localStorage.getItem(LS)) || {}; } catch { }
const save = () => { try { localStorage.setItem(LS, JSON.stringify(M)); } catch { toast('Браузер не даёт сохранить отметку'); } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
// --- адрес страницы хранит все фильтры ---
let S = {}, limit = 25, opened = null;
const parse = () => { const [p, q] = (location.hash.slice(1) || '/').split('?'); return { path: p, ...Object.fromEntries(new URLSearchParams(q || '')) }; };
const link = o => { const { path, ...r } = { ...S, ...o }; const q = new URLSearchParams(Object.entries(r).filter(([, x]) => x)).toString(); return '#' + path + (q ? '?' + q : ''); };
const go = o => { limit = 25; location.hash = link(o); };
const NAV = [['/', 'Слова знания'], ['/molitvy', 'Молитвы целиком'], ['/video', 'Служения и передачи'], ['/pisanie', 'Места Писания'], ['/moi', 'Мои отметки']];
const test = { topic: (r, x) => r.tp.includes(x), who: (r, x) => r.a === x, gen: (r, x) => x === 'x' ? !r.g : r.g.includes(x), cat: (r, x) => V[r.v].c === x, year: (r, x) => (V[r.v].d || '').startsWith(x), kind: (r, x) => r.p === x };
const filt = (L, keys, skip) => { const tk = toks(S.q || ''), noC = keys.includes('kind') && !S.kind && skip !== 'kind'; return L.filter(r => (!noC || r.p !== 'c') && keys.every(k => k === skip || !S[k] || test[k](r, S[k])) && tk.every(t => has(r.h, t))); };
const opts = (L, keys, k, list) => { const base = filt(L, keys, k), n = {}; for (const [x] of list) n[x] = 0; for (const r of base) for (const [x] of list) if (test[k](r, x)) n[x]++;
  return list.map(([x, t]) => `<button class="opt" data-set="${k}" data-val="${x}" aria-pressed="${S[k] === x}" ${!n[x] && S[k] !== x ? 'disabled' : ''}><span>${esc(t)}</span><span>${nf(n[x])}</span></button>`).join(''); };
const years = [...new Set(V.map(v => (v.d || '').slice(0, 4)).filter(Boolean))].sort().reverse();
const side = (L, keys) => {
  let h = ''; const box = (t, k, l) => { if (keys.includes(k)) h += `<h2>${t}</h2>` + opts(L, keys, k, l); };
  box('Кто молится', 'who', Object.entries(WHO)); box('Какое слово', 'kind', Object.entries(KIND)); box('О ком', 'gen', Object.entries(GEN));
  if (keys.includes('topic')) for (const g of ['Тело', 'Душа', 'Семья', 'Жизнь']) { const l = topics.filter(t => t[2] === g); h += `<h2>${g}</h2>` + opts(L, keys, 'topic', l); }
  box('Где прозвучало', 'cat', cats);
  if (keys.includes('year')) h += `<h2><label for="yr">Год</label></h2><select id="yr" data-sel="year"><option value="">Все годы</option>${years.map(y => `<option ${S.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select>`;
  return `<button class="fbtn" data-act="filters">Фильтры</button><aside class="side" aria-label="Фильтры">${h}</aside>`;
};
const chips = keys => { const nm = { topic: x => T[x]?.[1], who: x => WHO[x], gen: x => GEN[x], cat: x => CAT[x], year: x => x, kind: x => KIND[x], book: x => x, q: x => `«${x}»` };
  const a = ['q', ...keys].filter(k => S[k] && nm[k]); return a.map(k => `<button class="chip" data-set="${k}" data-val="" aria-label="Убрать фильтр ${esc(nm[k](S[k]))}">${esc(nm[k](S[k]))} ×</button>`).join('') + (a.length > 1 ? '<button class="chip" data-act="reset">Сбросить всё</button>' : ''); };
const timeline = (v, vi, on) => { const D = v.dur || 1, W = [...new Set([...(byV.get(vi) || []), ...(on || [])])]; if (!W.length && !pByV.has(vi)) return ''; const f = x => (Math.min(1, x / D) * 100).toFixed(2);
  return `<div class="tl" aria-label="Лента видео">${(pByV.get(vi) || []).map(p => `<span class="pr" style="left:${f(p.s)}%;width:${f(p.e - p.s)}%"></span>`).join('')}${W.map(r => `<a class="${r.a} ${!on || on.has(r) ? 'on' : ''}" style="left:${f(r.s)}%" href="${url(v, r.s)}" target="_blank" rel="noopener" title="${tc(r.s)} ${esc(r.tp.map(k => T[k][1]).join(', '))}" tabindex="-1"></a>`).join('')}</div>`; };
const play = (vi, s, cls) => `<a class="tc ${cls || ''}" href="${url(V[vi], s)}" target="_blank" rel="noopener" aria-label="Смотреть с ${tc(s)}">${tc(s)}</a>`;
const row = (r, tk, full) => { const m = M[r.key], v = V[r.v];
  const al = (r.al || []).slice(0, 6).map(([vi, s]) => `<a href="${url(V[vi], s)}" target="_blank" rel="noopener">${esc(dt(V[vi].d))}, ${tc(s)}</a>`).join('; ');
  return `<article class="row ${r.a}" id="r-${r.key}">${play(r.v, r.s)}<div><p class="x">${hl(r.x, r, tk)}</p>
  <div class="info"><span class="who">${WHO[r.a]}${r.ah === 'speech' ? ' (по речи)' : ''}</span>${[...r.g].map(g => `<span>${GEN[g]}</span>`).join('')}${r.tp.map(k => `<button class="tag" data-set="topic" data-val="${k}">${T[k][1]}</button>`).join('')}</div>
  ${al ? `<div class="info"><span>Повтор этой молитвы: ${al}${r.al.length > 6 ? ` и ещё ${r.al.length - 6}` : ''}</span></div>` : ''}
  <div class="info"><button data-act="copy" data-k="${r.i}">Скопировать</button><button data-act="star" data-k="${r.i}" class="${m?.star ? 'done' : ''}">${m?.star ? 'В отметках' : 'Отметить'}</button><button data-act="note" data-k="${r.i}" class="${m?.note ? 'done' : ''}">${m?.note ? 'Изменить свидетельство' : 'Добавить свидетельство'}</button><button data-act="hide" data-k="${r.i}">${m?.hide ? 'Вернуть' : 'Не слово знания'}</button></div></div>
  ${m?.note ? `<div class="saved">${m.name ? `<b>${esc(m.name)}</b>\n` : ''}${esc(m.note)}</div>` : ''}
  ${opened === r.key ? `<form class="note" data-k="${r.i}"><label>Кто свидетельствует<input name="name" value="${esc(m?.name)}" placeholder="Имя, город"></label><label>Что произошло, ссылка на видео или письмо<textarea name="note" rows="3">${esc(m?.note)}</textarea></label><div class="act"><button class="pri">Сохранить свидетельство</button><button type="button" class="lnk" data-act="note" data-k="${r.i}">Закрыть</button></div></form>` : ''}</article>`; };
const vmeta = v => `<div class="meta"><span>${v.d ? 'Опубликовано ' : ''}${dt(v.d)}</span><span>${CAT[v.c]}</span><span>${FORM[v.f]}${v.dur ? ', ' + tc(v.dur) : ''}</span></div>`;
const vhead = (v, vi) => `<div class="gh"><h2><a href="#/v/${v.id}">${esc(v.t)}</a></h2>${vmeta(v)}</div>`;
const groups = L => { const m = new Map(); for (const r of L) (m.get(r.v) || m.set(r.v, []).get(r.v)).push(r); return [...m]; };
const sorter = () => `<label class="sort">Порядок <select data-sel="sort"><option value="">сначала новые</option><option value="old" ${S.sort === 'old' ? 'selected' : ''}>сначала старые</option><option value="many" ${S.sort === 'many' ? 'selected' : ''}>где слов больше</option></select></label>`;
const ordered = g => { if (S.sort === 'old') return g.slice().sort((a, b) => (V[a[0]].d || '9') < (V[b[0]].d || '9') ? -1 : 1); if (S.sort === 'many') return g.slice().sort((a, b) => b[1].length - a[1].length); return g; };
const more = (n, t) => n > limit ? `<button class="more" data-act="more">Показать ещё (${nf(n - limit)} ${t})</button>` : '';
const empty = (t, p) => `<div class="empty"><h2>${t}</h2><p>${p}</p>${Object.keys(S).length > 1 ? '<button class="pri" data-act="reset">Сбросить фильтры</button>' : ''}</div>`;
const K = ['who', 'kind', 'gen', 'topic', 'cat', 'year'];
function words(only) {
  const tk = toks(S.q || ''), src = only || R.filter(r => !M[r.key]?.hide), L = filt(src, K), g = ordered(groups(L)), gm = S.kind === 'c';
  return `<div class="cols">${side(src, K)}<section><div class="sum"><h1>${gm ? pl(L.length, 'общая молитва', 'общие молитвы', 'общих молитв') : pl(L.length, 'слово знания', 'слова знания', 'слов знания')} в ${pl(g.length, 'видео', 'видео', 'видео')}</h1>${sorter()}</div><div class="sum">${chips(K)}</div>
  ${g.slice(0, limit).map(([vi, l]) => { const on = new Set(l), n = l.length > 8 && opened !== 'v' + vi; return `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi, on)}${(n ? l.slice(0, 6) : l).map(r => row(r, tk)).join('')}${n ? `<div class="row"><span></span><div><a href="#/v/${V[vi].id}">Все слова этого видео (ещё ${l.length - 6})</a></div></div>` : ''}</div>`; }).join('') || empty('Ничего не нашлось', 'Попробуйте одно слово, например «колено», или уберите часть фильтров.')}${more(g.length, 'видео')}</section></div>`;
}
function prayers() {
  const k = ['who', 'topic', 'cat', 'year'], tk = toks(S.q || ''), L = filt(P, k), g = ordered(groups(L));
  return `<div class="cols">${side(P, k)}<section><div class="sum"><h1>${pl(L.length, 'молитва', 'молитвы', 'молитв')} в ${pl(g.length, 'видео', 'видео', 'видео')}</h1>${sorter()}</div><div class="sum">${chips(k)}</div>
  ${g.slice(0, limit).map(([vi, l]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi)}${l.map(p => `<article class="row ${p.a}">${play(vi, p.s)}<div><p class="x">${hl(p.x, null, tk)}</p><div class="info"><span class="who">${WHO[p.a]}${p.ah === 'speech' ? ' (по речи)' : ''}</span><span>${tc(p.s)}–${tc(p.e)}</span>${p.n ? `<span>${pl(p.n, 'слово знания', 'слова знания', 'слов знания')}</span>` : ''}${p.tp.slice(0, 5).map(t => `<button class="tag" data-set="topic" data-val="${t}">${T[t][1]}</button>`).join('')}</div></div></article>`).join('')}</div>`).join('') || empty('Молитв не нашлось', 'Уберите часть фильтров или измените запрос.')}${more(g.length, 'видео')}</section></div>`;
}
const VX = V.map((v, i) => ({ v: i, h: norm(v.t + ' ' + CAT[v.c]), tp: [], a: '', g: '' }));
function videos() {
  const k = ['cat', 'year'], L = filt(VX, k), g = ordered(L.map(x => [x.v, byV.get(x.v) || []]));
  return `<div class="cols">${side(VX, k)}<section><div class="sum"><h1>${pl(L.length, 'видео', 'видео', 'видео')}</h1>${sorter()}</div><div class="sum">${chips(k)}</div>${g.slice(0, limit).map(([vi, l]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi) || '<div class="tl" style="height:8px;visibility:hidden"></div>'}<div class="gh" style="padding-bottom:14px"><span class="meta">${l.length ? pl(l.length, 'слово знания', 'слова знания', 'слов знания') : V[vi].tr ? 'Слов знания не найдено' : 'У этого видео нет субтитров на YouTube'}</span></div></div>`).join('') || empty('Видео не нашлось', 'Измените запрос или уберите фильтры.')}${more(g.length, 'видео')}</section></div>`;
}
test.book = (b, x) => b.b === x;
function verses() {
  const tk = toks((S.q || '').replace(/[:.,]/g, ' ')), base = B.filter(b => tk.every(t => has(b.h, t))), L = base.filter(b => !S.book || b.b === S.book), n = {}; base.forEach(b => n[b.b] = (n[b.b] || 0) + 1);
  const ord = x => { const i = books.indexOf(x.replace(/^\d /, '')); return (i < 0 ? 99 : i) * 10 + (+x[0] || 0); };
  const refs = new Map(); L.forEach(b => { const k = b.b + ' ' + b.c + (b.v2 || b.v ? ':' + b.v : ''); (refs.get(k) || refs.set(k, []).get(k)).push(b); });
  const list = [...refs].sort((a, b) => S.book ? a[1][0].c - b[1][0].c || (a[1][0].v || 0) - (b[1][0].v || 0) : b[1].length - a[1].length);
  return `<div class="cols"><button class="fbtn" data-act="filters">Книги Библии</button><aside class="side" aria-label="Книги Библии"><h2>Книга</h2>${Object.keys(n).sort((a, b) => ord(a) - ord(b)).map(x => `<button class="opt" data-set="book" data-val="${esc(x)}" aria-pressed="${S.book === x}"><span>${esc(x)}</span><span>${n[x]}</span></button>`).join('')}</aside><section><div class="sum"><h1>${pl(refs.size, 'место Писания', 'места Писания', 'мест Писания')}</h1></div><div class="sum">${chips(['book'])}</div>
  ${list.slice(0, limit).map(([k, l]) => `<div class="grp"><div class="gh"><h2>${esc(k)}</h2><div class="meta">${pl(l.length, 'раз', 'раза', 'раз')} в эфире</div></div>${l.slice(0, 5).map(b => `<article class="row">${play(b.v0, b.s)}<div><p class="x">${hl(b.x, null, tk)}</p><div class="info"><a href="#/v/${V[b.v0].id}">${esc(V[b.v0].t)}</a><span>${dt(V[b.v0].d)}</span></div></div></article>`).join('')}</div>`).join('') || empty('Такого места не нашлось', 'Напишите, например, «Исаия 53» или «Псалтирь 90».')}${more(list.length, 'мест')}</section></div>`;
}
function mine() {
  const L = R.filter(r => M[r.key]?.star || M[r.key]?.note), H = R.filter(r => M[r.key]?.hide), ex = '<div class="sum"><button class="chip" data-act="export">Сохранить отметки в файл</button><button class="chip" data-act="import">Загрузить из файла</button></div><p class="meta">Отметки и свидетельства хранятся в этом браузере. Чтобы передать их другому человеку, сохраните файл.</p>';
  const list = l => groups(l).map(([vi, a]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi, new Set(a))}${a.map(r => row(r)).join('')}</div>`).join('');
  return `<div class="vid"><div class="sum"><h1>Мои отметки</h1></div>${ex}<br>${L.length ? list(L) : empty('Пока пусто', 'Нажмите «Отметить» или «Добавить свидетельство» под словом знания, и оно появится здесь.')}${H.length ? `<h2>Скрытые: ${H.length}</h2>${list(H)}` : ''}</div>`;
}
const TRC = {}; window.TR = (id, d) => { TRC[id] = d; };
function video(id) {
  const vi = V.findIndex(v => v.id === id), v = V[vi]; if (!v) return `<div class="vid">${empty('Видео нет в архиве', 'Возможно, его удалили с канала.')}</div>`;
  const l = (byV.get(vi) || []).filter(r => !M[r.key]?.hide), p = pByV.get(vi) || [], tab = S.tab || (l.length ? 'w' : v.tr ? 't' : 'w'), tb = (k, t) => `<button role="tab" aria-selected="${tab === k}" data-set="tab" data-val="${k}">${t}</button>`; let h = '';
  if (tab === 'w') h = l.length ? `<div class="grp">${l.map(r => row(r)).join('')}</div>` : empty('Слов знания не найдено', v.tr ? 'Посмотрите текст видео: его можно искать по словам.' : 'У этого видео нет субтитров на YouTube.');
  if (tab === 'p') h = `<div class="grp">${p.map(x => `<article class="row ${x.a}">${play(vi, x.s)}<div><p class="x">${esc(x.x)}</p><div class="info"><span class="who">${WHO[x.a]}</span><span>${tc(x.s)}–${tc(x.e)}</span></div></div></article>`).join('')}</div>`;
  if (tab === 't') { if (!TRC[id]) { const s = document.createElement('script'); s.src = `data/v/${id}.js`; s.onload = () => { s.remove(); render(1); }; s.onerror = () => { TRC[id] = []; render(1); }; document.head.append(s); h = '<p>Загружаю текст…</p>'; }
    else h = `<label class="vh" for="tf">Поиск по тексту</label><input class="find" id="tf" placeholder="Найти в этом видео"><div id="trt">${trText(vi, '')}</div>`; }
  return `<div class="vid"><h1>${esc(v.t)}</h1>${vmeta(v)}${timeline(v, vi)}<div class="sum"><a href="${url(v, 0)}" target="_blank" rel="noopener">Открыть на YouTube</a></div><div class="tabs" role="tablist">${tb('w', 'Слова знания: ' + l.length)}${p.length ? tb('p', 'Молитвы: ' + p.length) : ''}${v.tr ? tb('t', 'Весь текст') : ''}</div>${h}</div>`;
}
const trText = (vi, q) => { const tk = toks(q), a = TRC[V[vi].id], o = []; let c = null;
  for (const [s, t] of a) { if (tk.length) { const n = norm(t); if (tk.every(x => has(n, x))) o.push([s, t]); } else if (c && s - c[0] < 30 && c[1].length < 420) c[1] += ' ' + t; else o.push(c = [s, t]); }
  return o.length ? `<div class="tr">${o.map(([s, t]) => `<a href="${url(V[vi], s)}" target="_blank" rel="noopener">${tc(s)}</a><p>${hl(t, null, tk)}</p>`).join('')}</div>` : '<p>В этом видео таких слов нет.</p>'; };
function render(keep) {
  S = parse(); if ($('#q') !== document.activeElement) $('#q').value = S.q || '';
  const y = scrollY, isV = S.path.startsWith('/v/'), op = $('.side.open');
  $('#nav').innerHTML = NAV.map(([p, t]) => `<a href="#${p}" ${S.path === p ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  main.innerHTML = isV ? video(S.path.slice(3)) : S.path === '/molitvy' ? prayers() : S.path === '/video' ? videos() : S.path === '/pisanie' ? verses() : S.path === '/moi' ? mine() : words();
  if (op && keep !== 2) $('.side')?.classList.add('open');
  scrollTo(0, keep ? y : 0);
}
let last = ''; addEventListener('hashchange', () => { const p = parse().path, same = p === last; last = p; if (!same) limit = 25; opened = null; render(same ? 0 : 2); }); last = parse().path;
$('#sf').addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(), l = ['/', '/molitvy', '/video', '/pisanie'].includes(S.path) ? S.path : '/'; limit = 25; const h = link({ path: l, q, tab: '' }); if (location.hash === h) render(); else location.hash = h; });
$('#q').addEventListener('search', e => { if (!e.target.value && S.q) go({ q: '' }); });
main.addEventListener('input', e => { if (e.target.id === 'tf') { const vi = V.findIndex(v => v.id === S.path.slice(3)); clearTimeout(main.t); main.t = setTimeout(() => $('#trt').innerHTML = trText(vi, e.target.value), 150); } });
main.addEventListener('change', e => { const k = e.target.dataset.sel; if (k) go({ [k]: e.target.value }); });
main.addEventListener('submit', e => { e.preventDefault(); const f = e.target, r = R[f.dataset.k], m = M[r.key] || {}; m.name = f.name.value.trim(); m.note = f.note.value.trim(); if (m.name && !m.note) m.note = 'Без описания'; M[r.key] = m; save(); opened = null; render(1); toast('Свидетельство сохранено'); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const { set, val, act, k } = b.dataset;
  if (set) return go({ path: S.path.startsWith('/v/') && set !== 'tab' ? '/' : S.path, ...(S.path.startsWith('/v/') && set !== 'tab' ? { tab: '' } : {}), [set]: S[set] === val ? '' : val });
  const r = k !== undefined && R[k];
  if (act === 'more') { limit += 25; render(1); } else if (act === 'reset') location.hash = S.path; else if (act === 'filters') $('.side').classList.toggle('open');
  else if (act === 'star') { const m = M[r.key] = M[r.key] || {}; m.star = !m.star; save(); render(1); } else if (act === 'hide') { const m = M[r.key] = M[r.key] || {}; m.hide = !m.hide; save(); render(1); toast(m.hide ? 'Скрыто. Вернуть можно в «Мои отметки»' : 'Возвращено'); }
  else if (act === 'note') { opened = opened === r.key ? null : r.key; render(1); $('.note input')?.focus(); }
  else if (act === 'copy') { const v = V[r.v], t = `${WHO[r.a] === WHO.n ? 'Молитва' : WHO[r.a]}, ${dt(v.d)}\n«${r.x}»\n${v.t}\nС ${tc(r.s)}: ${url(v, r.s)}`; copy(t); }
  else if (act === 'export') { const o = Object.entries(M).filter(([, m]) => m.star || m.note || m.hide), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(o), null, 1)], { type: 'application/json' })); a.download = 'otmetki.json'; a.click(); }
  else if (act === 'import') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); for (const [k, m] of Object.entries(d)) if (m && typeof m === 'object') M[k] = { ...M[k], ...m }; save(); render(1); toast('Отметки загружены'); } catch { toast('Это не файл отметок'); } }; i.click(); }
});
async function copy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Скопировано вместе со ссылкой'); }
$('#foot').innerHTML = `<p>Проверено ${pl(V.length, 'видео', 'видео', 'видео')} из ${nf(DB.total)} подходящих на канале «Миссия Возрождение Мира» (у ${nf(V.filter(v => !v.tr).length)} из них нет субтитров, их разобрать нельзя), обновлено ${dt(DB.built)} Слова знания найдены автоматически по субтитрам YouTube, поэтому в тексте бывают ошибки распознавания: сверяйтесь с видео.</p><p>Кто молится, берётся из названия видео. Пометка «по речи» значит, что имя определено по манере речи и может быть неточным.</p><p>Здесь собраны слова, сказанные в молитве. Это не медицинское подтверждение исцеления и не замена врачу.</p>`;
render();
})();
