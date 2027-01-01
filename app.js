(() => {
'use strict';
const $ = s => document.querySelector(s), main = $('#main');
if (typeof DB === 'undefined') { main.innerHTML = '<p class="load">Нет файла data/db.js. Запустите «Обновить архив».</p>'; return; }
const { v: V, r: R, p: P, b: B, topics, cats, books, progs, kn: KN0 } = DB;
const T = Object.fromEntries(topics.map(t => [t[0], t])), CAT = Object.fromEntries(cats), WHO = { v: 'Владимир Мунтян', w: 'Виктория Мунтян', n: 'Не определено' };
const PG = Object.fromEntries(progs.map(p => [p[0], p[1]])), pname = v => v.g.endsWith('_') ? '' : PG[v.g], KNF = {}; window.KN = (id, d) => { KNF[id] = d; };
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
const END = /(иями|ями|ами|ого|его|ому|ему|ыми|ими|остью|ость|ении|ение|ения|ению|ая|яя|ую|юю|ой|ей|ые|ие|ый|ий|ых|их|ым|им|ом|ем|ам|ям|ах|ях|ов|ев|ия|ию|ии|ью|ы|и|а|я|у|ю|о|е|ь)$/;
const stem = w => { if (w.length < 4) return w; const r = w.replace(END, ''); return r.length > 2 ? r : w; };
const toks = q => [...new Set((norm(q).match(/[a-zа-я0-9]+/g) || []).filter(w => w.length > 1 || /\d/.test(w)).map(stem))];
const has = (hay, t) => { let i = -1; while ((i = hay.indexOf(t, i + 1)) >= 0) if (i === 0 || !/[a-zа-я0-9]/.test(hay[i - 1])) return true; return false; };
R.forEach((r, i) => { r.i = i; r.a = r.a || 'n'; r.h = norm([r.x, r.tp.map(k => T[k][1] + ' ' + (SYN[k] || '')).join(' '), [...r.g].map(g => GEN[g]).join(' '), WHO[r.a], V[r.v].t, CAT[V[r.v].c]].join(' ')); r.key = V[r.v].id + '-' + r.s; });
P.forEach(p => { p.a = p.a || 'n'; p.h = norm([p.x, p.tp.map(k => T[k][1] + ' ' + (SYN[k] || '')).join(' '), WHO[p.a], V[p.v].t, CAT[V[p.v].c]].join(' ')); });
B.forEach(b => { b.ref = b.b + ' ' + b.c + (b.v ? ':' + b.v + (b.v2 ? '–' + b.v2 : '') : ''); b.h = norm(b.ref + ' ' + b.x + ' ' + V[b.v0 = b.v0 ?? 0].id); });
// --- поиск обычной фразой: кто, возраст, болезнь, остальные слова ---
const RX = Object.fromEntries(Object.entries(DB.rx).map(([k, p]) => [k, new RegExp(p.replace(/\\b/g, '(?:(?<=[\\wа-яё])(?![\\wа-яё])|(?<![\\wа-яё])(?=[\\wа-яё]))').replace(/(?<!\[)\\w/g, '[\\wа-яё]'), 'gi')]));
const SYNS = Object.fromEntries(Object.entries(SYN).map(([k, v]) => [k, new Set(norm(v).split(' ').map(stem))]));
const STOP = new Set(DB.stop);
const NOISE = /^(слов[оа]?|словознани.*|знани.*|получа.*|исцел[яеи].*|исцелен.*|болезн.*|болит|боль|боли|болел.*|болеет|диагноз.*|проблем.*|слыша.*|слышн.*|ищ[уеи].*|искать|найти|найди|помни.*|говори.*|сказал.*|молитв.*|молил.*|друг.*|привет|пожалуйста|где-то|кто-то|какой.*|какая.*|человек.*|люд(и|ей|ям)|лет|год(а|у|ик.*)?|возраст.*|около|примерно|старше|младше|от|до|из|по|во|на|не|ли|то|же|бы|за|ты|вы|мы|он|я|и|в|с|у|о|а|к)$/;
const GR = [['w', /^(женщин|девушк|бабушк|сестр|мамочк)/, 'женщина'], ['m', /^(мужчин|парен|парн|дедушк|брат)/, 'мужчина'], ['c', /^(ребен|мальчик|девочк|малыш|дет(и|ей|ям|ск))/, 'ребёнок']];
const GT = { w: /женщин|девушк|сестр[аеу]|сестричк|бабушк|мамочк/, m: /мужчин|парень|парн[яю]|дедушк|(^|[^а-я])брат[ау]?([^а-я]|$)/, c: /ребен|мальчик|девочк|малыш|(^|[^а-я])дет(и|ей|ям|ск)/ };
const NUMW = { десят: 10, двадцат: 20, тридцат: 30, сорок: 40, пятьдесят: 50, пятидесят: 50, шестьдесят: 60, шестидесят: 60, семьдесят: 70, семидесят: 70, восемьдесят: 80, восьмидесят: 80, девяност: 90 };
const UNITW = { один: 1, два: 2, двух: 2, три: 3, трех: 3, четыре: 4, четырех: 4, пять: 5, пяти: 5, шесть: 6, шести: 6, семь: 7, семи: 7, восемь: 8, восьми: 8, девять: 9, девяти: 9 };
const digits = t => t.replace(new RegExp(`(?<![а-я])(${Object.keys(NUMW).sort((a, b) => b.length - a.length).join('|')})[ьиа]?(?:\\s+(${Object.keys(UNITW).sort((a, b) => b.length - a.length).join('|')}))?(?![а-я])`, 'g'), (_, a, b) => NUMW[a] + (UNITW[b] || 0));
const AGE = /(?<!\d)(\d{1,2})(?:\s*[-–—,]?\s*(?:до\s|или\s)?(\d{1,2}))?\s*(?:-?ти\s*)?(?:лет(?![а-я])|год(?:а|у|ик)?(?![а-я])|-?летн[а-я]*)|(?<!\d)(\d{1,2})\s*[-–—]\s*(\d{1,2})(?!\d)|(?<![а-я])(?:лет|за|под|возраст[а-я]*)\s(\d{2})(?!\d)/g;
const uq = {}, SM = '§', sm = q => q[0] === SM;
const LITTLE = new Set('и в во на не ни но а с со к ко о об от до из за по под при над у для то же ли бы что чтоб чтобы как так где когда если или да нет он она они оно я ты мы вы его ее их ему ей им меня мне тебя тебе нас нам вас вам себя себе свой своя свое свои свою мой моя мое мои твой это этот эта эти этого тот та те там тут вот еще уже все всё всех весь вся был была было были быть есть будет который которая которое которые кто надо нужно найди найти найдите выражение выражения место места говорит говорил говорят сказал апостол апостола апостолу апостолом владимир владимира виктория виктории мунтян мунтяна'.split(' '));
// разные формы одного глагола, которые не сводятся к общей основе
const KIN = [['слуша', 'послуша', 'переслуша', 'прослуша', 'переслушива'], ['чита', 'прочита', 'перечит', 'перечитыва', 'почита'], ['просыпа', 'просн', 'проснул', 'встаю', 'встава'], ['засыпа', 'засн', 'заснул', 'усн', 'уснул'], ['начина', 'нача', 'начн', 'начал'], ['закрыва', 'закры', 'закрыт', 'закро', 'заверш', 'заканчива', 'законч', 'закончит'], ['загорел', 'загора', 'загорит', 'горящ', 'горел', 'горит', 'вспыхн', 'вспыхнул'], ['тернов', 'терновник'], ['молюс', 'молит', 'молил', 'молитьс', 'молилс', 'молитес', 'молис']].map(l => l.map(w => stem(w)));
const sermonUnits = q => { const U = [], used = new Set(), put = w => { const s = stem(w); if (used.has(s)) return; used.add(s); U.push({ k: 'word', s, tp: [], w: 1, t: w, sm: 1, kin: (KIN.find(l => l.some(x => x === s || (x.length > 4 && s.startsWith(x)))) || []).filter(x => x !== s) }); };
  const ws = norm(q).match(/[а-яa-z0-9]+/g) || []; ws.filter(w => w.length > 2 && !LITTLE.has(w) && !STOP.has(w)).forEach(put); if (!U.length) ws.filter(w => w.length > 2 && !STOP.has(w)).forEach(put); return U; };
function units(q) {
  if (uq[q]) return uq[q]; if (sm(q)) return uq[q] = sermonUnits(q); let t = digits(norm(q)); const U = [], used = new Set();
  t = t.replace(AGE, (_, a, b, c, d, e) => { const x = +(a || c || e), y = +(b || d || x); if (x && !U.some(u => u.k === 'age')) U.push({ k: 'age', lo: Math.min(x, y), hi: Math.max(x, y), w: 3, t: y !== x ? `${Math.min(x, y)}–${Math.max(x, y)} лет` : `${x} лет` }); return ' '; });
  const T0 = {}; for (const k in RX) for (const m of t.matchAll(RX[k])) for (const w of m[0].match(/[а-яa-z]+/g) || []) (T0[w] = T0[w] || new Set()).add(k);
  const ws = t.match(/[а-яa-z]+/g) || [], add = (w, weak) => { const s = stem(w), tp = new Set(T0[w] || []); for (const k in SYNS) if (SYNS[k].has(s)) tp.add(k); if (!used.has(s)) { used.add(s); U.push({ k: 'word', s, tp: [...tp], w: weak ? 1 : 4, t: w }); } };
  for (const w of ws) { const g = GR.find(x => x[1].test(w)); if (g) { if (!U.some(u => u.k === 'gen' && u.g === g[0])) U.push({ k: 'gen', g: g[0], w: 2, t: g[2] }); }
    else if (/^(владимир|виктори|апостол)/.test(w)) { const a = /^виктор/.test(w) ? 'w' : 'v'; if (!U.some(u => u.k === 'who')) U.push({ k: 'who', a, w: 2, t: WHO[a] }); }
    else if (/^мунтян/.test(w) || NOISE.test(w) || STOP.has(w) || w.length < 3) continue; else add(w); }
  if (!U.length) for (const w of ws) if (w.length > 3) add(w, true); // запрос из одних общих слов
  return uq[q] = U;
}
const stems = r => r.st || (r.st = new Set((norm(r.x).match(/[а-яa-z]{3,}/g) || []).map(stem)));
const wordIn = (st, s) => { if (st.has(s)) return true; if (s.length > 4) for (const x of st) if (x.startsWith(s)) return true; return false; };
const ageFit = (u, L) => { let b = 0; for (const [a, z] of L) { const d = Math.max(0, a - u.hi, u.lo - z); b = Math.max(b, d === 0 ? 1 : d <= 2 ? .7 : d <= 5 ? .35 : 0); } return b; };
const DIRE = /неизлечим|плохая болезнь|смертельн[а-я]+ (болезн|диагноз)/; // о раке часто говорят, не называя его: такое место показываем среди похожих
const fit = (u, r) => u.k === 'gen' ? +((r.g || '').includes(u.g) || GT[u.g].test(r.nx || (r.nx = norm(r.x)))) : u.k === 'who' ? +(r.a === u.a) : u.k === 'age' ? (r.y ? ageFit(u, r.y) : 0) : wordIn(stems(r), u.s) || (u.alt || []).some(x => stems(r).has(x)) ? 1 : u.tp.some(k => r.tp.includes(k)) ? .6 : u.tp.includes('onko') && DIRE.test(r.nx || (r.nx = norm(r.x))) ? .5 : 0;
// оценка: доля совпавшего; full — совпало всё, что человек написал
function rate(q, r) {
  const U = units(q); if (!U.length) return { s: 1, full: true, hit: [], no: [] }; let sum = 0, all = 0; const hit = [], no = [];
  for (const u of U) { const f = fit(u, r); all += u.w; sum += u.w * f; if (f >= (u.k === 'age' ? 1 : .6)) hit.push(u); else no.push(u); if (u.k === 'age' && !f && r.y) sum -= 1; }
  return { s: sum / all, full: !no.length, hit, no };
}
// насколько близко друг к другу стоят слова запроса: 1 — подряд, 0 — далеко
const close = (q, x) => { const U = units(q); if (U.length < 2) return 0; const W = (norm(x).match(/[а-яa-z0-9]+/g) || []).map(stem), P = []; W.forEach((w, i) => U.forEach((u, j) => { if (w === u.s || (u.s.length > 4 && w.startsWith(u.s)) || (u.alt || u.kin || []).includes(w)) P.push([i, j]); }));
  let best = 99; for (let a = 0; a < P.length; a++) { const got = new Set(); for (let b = a; b < P.length && P[b][0] - P[a][0] < 25; b++) { got.add(P[b][1]); if (got.size === U.length) { best = Math.min(best, P[b][0] - P[a][0]); break; } } } return best > 24 ? 0 : 1 - Math.max(0, best - U.length + 1) / 26; };
const HEAL = /исцел|прямо сейчас|прикаса|разруш/;
const ranked = (L, q) => { const m = new Map(); for (const r of L) { const z = rate(q, r); if (z.full || z.s >= .5) { z.o = (sm(q) ? close(q, r.x) * .4 - (r.p === 't' ? 0 : .04) : 0) + (phrase(q, r.x) ? .5 : 0) + z.s + (z.full ? 1 : 0) + (r.p === 'p' ? .03 : 0) + (r.p === 't' ? -.02 : .02) + (r.p === 't' && !sm(q) && !HEAL.test(norm(r.x)) ? -.08 : 0); m.set(r, z); } } return m; };
// --- полный текст: указатель разбит на части, грузим только нужные ---
const IDX = {}, wait = {}; window.IX = (i, d) => { IDX[i] = d; };
const script = src => wait[src] || (wait[src] = new Promise(ok => { const e = document.createElement('script'); e.src = src + '?v=' + DB.ver; e.onload = () => { e.remove(); ok(true); }; e.onerror = () => { e.remove(); delete wait[src]; ok(false); }; document.head.append(e); }));
const shard = w => { let h = 0; for (const c of w) h = (h * 31 + c.codePointAt(0)) % 1000003; return h % DB.shards; };
const posts = async w => { const i = shard(w); if (!IDX[i] && !await script(`data/i/${i}.js`)) throw 0; const s = IDX[i]?.[w]; if (!s) return []; let p = 0; return s.split(' ').map(x => p += parseInt(x, 36)); };
const EX = {}, TRC = {}, HIT = {}; window.TR = (id, d) => { TRC[id] = d; };
// словарь архива (частые слова раньше): другие формы слова и опечатки
let VOC = null, VS = null; window.VC = s => { VOC = s.split(' '); VS = new Set(VOC); };
const dist = (a, b, k) => { if (Math.abs(a.length - b.length) > k) return 9; let p = [], c = Array.from({ length: b.length + 1 }, (_, i) => i), pp; for (let i = 1; i <= a.length; i++) { pp = p; p = c; c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } } return c[b.length]; };
async function expand(U) {
  const W = U.filter(u => u.k === 'word' && !u.alt); if (!W.length) return; if (!VOC) await script('data/i/voc.js');
  for (const u of W) { const s = u.s, n = s.length, a = u.alt = [...u.kin || []]; if (!VOC) { delete u.alt; continue; }
    if (n > 3) for (const x of [s.slice(0, -1) + 'е' + s.slice(-1), s.slice(0, -1) + 'о' + s.slice(-1), /[ео]/.test(s[n - 2]) ? s.slice(0, -2) + s.slice(-1) : '']) if (x.length > 2 && VS.has(x)) a.push(x); // почки — почек
    if (n > 4) a.push(...VOC.filter(x => x !== s && x.startsWith(s)).slice(0, 8));
    if (!VS.has(s) && a.length === (u.kin || []).length && n > 4) { let b = n > 7 ? 2 : 1, f = null; for (const x of VOC) if (x[0] === s[0]) { const d = dist(s, x, b); if (d < b || (d === b && !f)) { b = d; f = x; if (d < 2) break; } } if (f) { a.push(f); u.fix = 1; for (const k in SYNS) if (SYNS[k].has(f) && !u.tp.includes(k)) u.tp.push(k); } }
  }
}
// где в архиве звучит каждая часть запроса: номера отрезков по 30 секунд
const hits = q => HIT[q] || (HIT[q] = (async () => {
  const U = units(q).filter(u => u.k !== 'who'); await expand(U);
  const M1 = await Promise.all(U.map(async u => { const m = new Map(), put = (L, f) => { for (const p of L) if ((m.get(p) || 0) < f) m.set(p, f); };
    if (u.k === 'gen') put(await posts('#' + u.g), 1);
    else if (u.k === 'age') await Promise.all(Array.from({ length: u.hi - u.lo + 11 }, (_, i) => u.lo - 5 + i).filter(y => y > 0).map(async y => put(await posts('#y' + y), ageFit(u, [[y, y]]))));
    else { await Promise.all([u.s, ...(u.alt || [])].map(async w => put(await posts(w), 1))); for (const k of u.tp) put(await posts('#' + k), .6); } return m; }));
  if (sm(q)) U.forEach((u, i) => u.w = Math.max(.7, Math.log(4e5 / (M1[i].size + 20)) / 2.5));
  // соседние отрезки считаем вместе: фраза может попасть на границу
  const tot = new Map(), all = U.reduce((a, u) => a + u.w, 0) || 1; M1.forEach((m, i) => { const near = new Map(); for (const [p, f] of m) for (const d of [0, 1, -1]) { const x = f * (d ? .9 : 1); if ((near.get(p + d) || 0) < x) near.set(p + d, x); } for (const [p, f] of near) tot.set(p, (tot.get(p) || 0) + f * U[i].w); });
  const list = [], got = new Map(); for (const [p, s] of [...tot].filter(x => x[1] / all >= .55).sort((a, b) => b[1] - a[1] || b[0] - a[0])) { let lo = 0, hi = V.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (DB.off[m] <= p) lo = m; else hi = m - 1; } while (lo && !V[lo].tr) lo--; const b = p - DB.off[lo], g = got.get(lo) || got.set(lo, new Set()).get(lo); if (b < 0 || g.has(b) || g.has(b - 1) || g.has(b + 1) || g.has(b - 2) || g.has(b + 2)) continue; g.add(b); list.push([lo, b, s / all]); }
  return { U, M1, tot, all, list };
})().catch(e => { delete HIT[q]; throw e; }));
const plain = s => ' ' + (norm(s).match(/[а-яa-z0-9]+/g) || []).join(' ') + ' ', phrase = (q, x) => { const p = plain(q); return p.length > 10 && p.trim().includes(' ') && plain(x).includes(p); };
const facts = x => { const n = norm(x), r = { x, g: Object.keys(GT).filter(g => GT[g].test(n)).join(''), tp: Object.keys(RX).filter(k => { RX[k].lastIndex = 0; return RX[k].test(x); }) }, y = []; for (const m of digits(n).matchAll(AGE)) if (m[1] || m[5]) { const a = +(m[1] || m[5]); y.push([a, Math.max(a, +(m[2] || a))]); } if (y.length) r.y = y; return r; };
const needText = ids => Promise.all(ids.filter(id => !TRC[id]).map(id => script(`data/v/${id}.js`)));
// окно до 45 секунд, где совпало больше всего
function excerpt(q, vi, a, z) {
  const S = TRC[V[vi].id]; if (!S) return null; const L = S.filter(([s]) => s >= a && s < z); let top = null;
  for (let i = 0; i < L.length; i++) { let x = ''; const s0 = L[i][0]; for (let j = i; j < L.length && L[j][0] - s0 < 45 && x.length < 420; j++) x += (x ? ' ' : '') + L[j][1]; const k = rate(q, facts(x)).s + (sm(q) ? close(q, x) * .4 : HEAL.test(norm(x)) ? .02 : 0) + (phrase(q, x) ? .3 : 0) + (rate(q, { ...facts(L[i][1]), tp: [] }).s > 0 ? .01 : 0); if (!top || k > top[0] - 1e-9) top = [k, s0, x]; }
  return top && [Math.max(0, top[1] - 1), top[2].length > 460 ? top[2].slice(0, 460).replace(/\s\S*$/, '') + '…' : top[2]];
}
// отрывки из полного текста с учётом выбранного года и раздела; page — сколько порций уже открыто
const SERM = vi => V[vi].c !== 'testimony' && V[vi].c !== 'music';
const FK = ['cat', 'prog', 'year', 'mon']; let page = 1; const ekey = (q, n) => [q, ...FK.map(k => S[k] || ''), n].join('|');
async function fulltext(q, n, key) {
  const F = FK.filter(k => S[k]).map(k => [k, S[k]]), ok = vi => (!sm(q) || SERM(vi)) && F.every(([k, x]) => k === 'mon' ? (V[vi].d || '').slice(5, 7) === x : test[k]({ v: vi }, x)); if (!units(q).some(u => u.k !== 'who')) return EX[key] = [];
  const { list } = await hits(q), take = [], per = {}; let left = 0;
  for (const [vi, b, s] of list) { if (!ok(vi)) continue; const t = b * DB.step; if (!sm(q) && (byV.get(vi) || []).some(r => r.s < t + 45 && (r.e || r.s) > t - 15 && !M[r.key]?.hide && rate(q, r).full)) continue; if (take.length >= 36 * n || (per[vi] || 0) >= 3 * n) { left += s >= .85; continue; } per[vi] = (per[vi] || 0) + 1; take.push([vi, b]); }
  await needText([...new Set(take.map(x => V[x[0]].id))]);
  const out = []; for (const [vi, b] of take) { const e = excerpt(q, vi, b * DB.step - 25, (b + 1) * DB.step + 25); if (e) out.push(pseudo(vi, ...e)); }
  const seen = new Map(); EX[key] = out.filter(r => { const l = seen.get(r.v) || seen.set(r.v, []).get(r.v); return !l.some(s => Math.abs(s - r.s) < 40) && l.push(r.s); }); EX[key].left = left; EX[key].all = list.filter(([vi, , s]) => ok(vi) && s > .899).length; return EX[key];
}
// молитвы ищем по всему тексту, а не только по началу: что из запроса прозвучало внутри молитвы и где плотнее всего
const PH = {}; async function inPrayers(q) {
  const { U, M1, tot, all } = await hits(q), W = units(q), sum = W.reduce((a, u) => a + u.w, 0) || 1, Z = new Map();
  for (const p of P) { const o = DB.off[p.v], a = o + Math.floor(p.s / DB.step), z = o + Math.floor(p.e / DB.step), ts = V[p.v].st || (V[p.v].st = new Set((norm(V[p.v].t).match(/[а-яa-z]{3,}/g) || []).map(stem))), hit = [], no = []; let s = 0, near = 0, at = a;
    for (const u of W) { let f = 0; if (u.k === 'who') f = +(p.a === u.a); else { const m = M1[U.indexOf(u)]; for (let b = a; b <= z && f < 1; b++) f = Math.max(f, m.get(b) || 0); if (u.k === 'word' && wordIn(ts, u.s)) f = Math.max(f, .9); } s += f * u.w; (f >= (u.k === 'age' ? 1 : .6) ? hit : no).push(u); }
    for (let b = a; b <= z; b++) { const x = (tot.get(b) || 0) / all; if (x > near + 1e-9) { near = x; at = b; } }
    s /= sum; if (hit.length && (!no.length || s >= .5)) Z.set(p, { s, full: !no.length, hit, no, near, at: (at - o) * DB.step, o: s + (no.length ? 0 : 1) + near * .6 }); }
  return PH[q] = Z;
}
const speaker = (vi, s) => { const p = (pByV.get(vi) || []).find(p => s >= p.s - 30 && s <= p.e + 30); if (p) return p.a === 'n' ? '' : p.a; const t = norm(V[vi].t), v = t.includes('владимир'), w = t.includes('виктори'); return v === w ? '' : v ? 'v' : 'w'; };
const EXR = new Map(); let exn = 0;
const pseudo = (vi, s, x) => { const v = V[vi], key = v.id + '-t' + s; if (EXR.has(key)) return EXR.get(key); const n = norm(x), r = { v: vi, s, x, p: 't', a: speaker(vi, s), g: Object.keys(GT).filter(g => GT[g].test(n)).join(''), tp: Object.keys(RX).filter(k => { RX[k].lastIndex = 0; return T[k] && k !== 'spirit' && RX[k].test(x); }), key, i: 't' + exn++ };
  const y = []; for (const m of digits(n).matchAll(AGE)) if (m[1] || m[5]) { const a = +(m[1] || m[5]); y.push([a, Math.max(a, +(m[2] || a))]); } if (y.length) r.y = y; EXR.set(key, r); EXR.set(r.i, r); return r; };
const byV = new Map(); R.forEach(r => r.p !== 'c' && (byV.get(r.v) || byV.set(r.v, []).get(r.v)).push(r));
const pByV = new Map(); P.forEach(p => (pByV.get(p.v) || pByV.set(p.v, []).get(p.v)).push(p));
const hl = (x, r, tk) => { // подсвечиваем слова запроса, а без запроса — саму болезнь
  const ws = tk && tk.length ? tk : r ? r.tp.flatMap(k => toks(SYN[k] || '')).filter(w => w.length > 2) : [];
  if (!ws.length) return esc(x);
  return x.split(/([А-Яа-яёЁA-Za-z0-9]+)/).map((p, i) => i % 2 && ws.some(w => w.length < 4 || /\d/.test(w) ? stem(norm(p)) === w : norm(p).startsWith(w)) ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
};
const hlw = q => { const U = units(q), a = U.flatMap(u => u.k === 'word' ? [u.s, ...u.tp.flatMap(k => [...SYNS[k] || []].filter(x => x.length > 2))] : u.k === 'gen' ? { w: ['женщин', 'девушк'], m: ['мужчин', 'парень', 'парн'], c: ['ребен', 'мальчик', 'девочк'] }[u.g] : []); const y = U.find(u => u.k === 'age'); if (y) for (let i = y.lo - 5; i <= y.hi + 5; i++) a.push(String(i)); return a; };
// --- отметки пользователя ---
const LS = 'slova-znaniya'; let M = {}; try { M = JSON.parse(localStorage.getItem(LS)) || {}; } catch { }
const save = () => { try { localStorage.setItem(LS, JSON.stringify(M)); } catch { toast('Браузер не даёт сохранить отметку'); } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
// --- адрес страницы хранит все фильтры ---
let S = {}, limit = 25, opened = null;
const parse = () => { const [p, q] = (location.hash.slice(1) || '/').split('?'); return { path: p, ...Object.fromEntries(new URLSearchParams(q || '')) }; };
const link = o => { const { path, ...r } = { ...S, ...o }; const q = new URLSearchParams(Object.entries(r).filter(([, x]) => x)).toString(); return '#' + path + (q ? '?' + q : ''); };
const YP = ['/', '/molitvy', '/propovedi', '/video', '/konspekty'], tail = o => { const q = new URLSearchParams(Object.entries(o).filter(([, x]) => x)).toString(); return q ? '?' + q : ''; };
const go = o => { limit = 25; location.hash = link(o); };
const NAV = [['/', 'Слова знания'], ['/molitvy', 'Молитвы целиком'], ['/propovedi', 'Проповеди'], ['/video', 'Программы и видео'], ['/konspekty', 'Конспекты'], ['/pisanie', 'Места Писания'], ['/moi', 'Мои отметки']];
const test = { topic: (r, x) => r.tp.includes(x), who: (r, x) => r.a === x, gen: (r, x) => x === 'x' ? !r.g : r.g.includes(x), cat: (r, x) => V[r.v].c === x, prog: (r, x) => V[r.v].g === x, year: (r, x) => (V[r.v].d || '').startsWith(x), mon: (r, x) => !S.year || (V[r.v].d || '').slice(5, 7) === x, kind: (r, x) => r.p === x, theme: (r, x) => r.th.includes(x) };
let RANK = null; // Map(запись -> оценка) для текущего запроса
const filt = (L, keys, skip) => { const noC = keys.includes('kind') && !S.kind && !S.q && skip !== 'kind'; return L.filter(r => (!noC || r.p !== 'c') && keys.every(k => k === skip || !S[k] || test[k](r, S[k])) && (!RANK || RANK.has(r))); };
const opts = (L, keys, k, list) => { const base = filt(L, keys, k), n = {}; for (const [x] of list) n[x] = 0; for (const r of base) for (const [x] of list) if (test[k](r, x)) n[x]++;
  return list.map(([x, t]) => `<button class="opt" data-set="${k}" data-val="${x}" aria-pressed="${S[k] === x}" ${!n[x] && S[k] !== x ? 'disabled' : ''}><span>${esc(t)}</span><span>${nf(n[x])}</span></button>`).join(''); };
const years = [...new Set(V.map(v => (v.d || '').slice(0, 4)).filter(Boolean))].sort().reverse();
const MON = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], m2 = i => String(i + 1).padStart(2, '0');
// разделы по годам, внутри года по месяцам; числа учитывают остальные фильтры и поиск
const period = (L, keys) => {
  const n = {}, base = filt(L, keys.filter(k => k !== 'year' && k !== 'mon')); for (const r of base) { const d = V[r.v].d || ''; n[d.slice(0, 4)] = (n[d.slice(0, 4)] || 0) + 1; n[d.slice(0, 7)] = (n[d.slice(0, 7)] || 0) + 1; }
  const b = (k, x, t, c) => `<button class="opt" data-set="${k}" data-val="${x}" aria-pressed="${(S[k] || '') === x}" ${!c && S[k] !== x && x ? 'disabled' : ''}><span>${t}</span><span>${nf(c || 0)}</span></button>`;
  return `<h2>Год</h2><div class="per">${b('year', '', 'Все годы', base.length)}${years.map(y => b('year', y, y, n[y])).join('')}</div>`
    + (S.year ? `<h2>Месяц, ${esc(S.year)}</h2><div class="per">${b('mon', '', 'Весь год', n[S.year])}${MON.map((t, i) => n[S.year + '-' + m2(i)] || S.mon === m2(i) ? b('mon', m2(i), t, n[S.year + '-' + m2(i)]) : '').join('')}</div>` : '');
};
const when = () => !S.year ? '' : S.mon && MON[S.mon - 1] ? `, ${MON[S.mon - 1].toLowerCase()} ${esc(S.year)}` : ` за ${esc(S.year)} год`;
const side = (L, keys) => {
  let h = keys.includes('year') ? period(L, keys) : ''; const box = (t, k, l) => { if (keys.includes(k)) h += `<h2>${t}</h2>` + opts(L, keys, k, l); };
  box(S.path === '/propovedi' ? 'Кто говорит' : 'Кто молится', 'who', Object.entries(WHO)); box('Какое слово', 'kind', Object.entries(KIND)); box('О ком', 'gen', Object.entries(GEN));
  if (keys.includes('topic')) for (const g of ['Тело', 'Душа', 'Семья', 'Жизнь']) { const l = topics.filter(t => t[2] === g); h += `<h2>${g}</h2>` + opts(L, keys, 'topic', l); }
  box('Где прозвучало', 'cat', cats);
  if (keys.includes('prog')) { const n = {}; for (const r of filt(L, keys, 'prog')) n[V[r.v].g] = (n[V[r.v].g] || 0) + 1; const l = progs.filter(p => !p[0].endsWith('_') && (n[p[0]] || S.prog === p[0]));
    if (l.length) h += `<h2><label for="pr">Программа или цикл</label></h2><select id="pr" data-sel="prog"><option value="">Все программы</option>${l.map(p => `<option value="${p[0]}" ${S.prog === p[0] ? 'selected' : ''}>${esc(p[1])} (${nf(n[p[0]] || 0)})</option>`).join('')}</select>`; }
  return `<button class="fbtn" data-act="filters">Годы и фильтры</button><aside class="side" aria-label="Фильтры">${h}</aside>`;
};
const chips = keys => { const nm = { topic: x => T[x]?.[1], who: x => WHO[x], gen: x => GEN[x], cat: x => CAT[x], prog: x => PG[x], kind: x => KIND[x], theme: x => (TH?.t.find(t => t[0] === x) || [])[1] || x, book: x => x, q: x => `«${x}»` };
  const a = ['q', ...keys].filter(k => S[k] && nm[k]); return a.map(k => `<button class="chip" data-set="${k}" data-val="" aria-label="Убрать фильтр ${esc(nm[k](S[k]))}">${esc(nm[k](S[k]))} ×</button>`).join('') + (a.length > 1 ? '<button class="chip" data-act="reset">Сбросить всё</button>' : ''); };
const timeline = (v, vi, on) => { const D = v.dur || 1, W = [...new Set([...(byV.get(vi) || []), ...(on || [])])]; if (!W.length && !pByV.has(vi)) return ''; const f = x => (Math.min(1, x / D) * 100).toFixed(2);
  return `<div class="tl" aria-label="Лента видео">${(pByV.get(vi) || []).map(p => `<span class="pr" style="left:${f(p.s)}%;width:${f(p.e - p.s)}%"></span>`).join('')}${W.map(r => `<a class="${r.a || 'n'} ${!on || on.has(r) ? 'on' : ''}" style="left:${f(r.s)}%" href="${url(v, r.s)}" target="_blank" rel="noopener" title="${tc(r.s)} ${esc(r.tp.map(k => T[k][1]).join(', '))}" tabindex="-1"></a>`).join('')}</div>`; };
const play = (vi, s, cls) => `<a class="tc ${cls || ''}" href="${url(V[vi], s)}" target="_blank" rel="noopener" aria-label="Смотреть с ${tc(s)}">${tc(s)}</a>`;
const row = (r, tk, full) => { const m = M[r.key], v = V[r.v];
  const al = (r.al || []).slice(0, 6).map(([vi, s]) => `<a href="${url(V[vi], s)}" target="_blank" rel="noopener">${esc(dt(V[vi].d))}, ${tc(s)}</a>`).join('; ');
  return `<article class="row ${r.a || 'n'}" id="r-${r.key}">${play(r.v, r.s)}<div><p class="x">${hl(r.x, r, tk)}</p>${fitLine(r)}
  <div class="info"><span class="who">${r.p === 't' ? 'Из текста передачи' + (r.a ? ', ' + WHO[r.a] : '') : WHO[r.a] + (r.ah === 'speech' ? ' (по речи)' : '')}</span>${[...r.g].map(g => `<span>${GEN[g]}</span>`).join('')}${r.tp.map(k => `<button class="tag" data-set="topic" data-val="${k}">${T[k][1]}</button>`).join('')}</div>
  ${al ? `<div class="info"><span>Повтор этой молитвы: ${al}${r.al.length > 6 ? ` и ещё ${r.al.length - 6}` : ''}</span></div>` : ''}
  <div class="info"><button data-act="copy" data-k="${r.i}">Скопировать</button><button data-act="star" data-k="${r.i}" class="${m?.star ? 'done' : ''}">${m?.star ? 'В отметках' : 'Отметить'}</button><button data-act="note" data-k="${r.i}" class="${m?.note ? 'done' : ''}">${m?.note ? 'Изменить свидетельство' : 'Добавить свидетельство'}</button><button data-act="hide" data-k="${r.i}">${m?.hide ? 'Вернуть' : 'Не слово знания'}</button></div></div>
  ${m?.note ? `<div class="saved">${m.name ? `<b>${esc(m.name)}</b>\n` : ''}${esc(m.note)}</div>` : ''}
  ${opened === r.key ? `<form class="note" data-k="${r.i}"><label>Кто свидетельствует<input name="name" value="${esc(m?.name)}" placeholder="Имя, город"></label><label>Что произошло, ссылка на видео или письмо<textarea name="note" rows="3">${esc(m?.note)}</textarea></label><div class="act"><button class="pri">Сохранить свидетельство</button><button type="button" class="lnk" data-act="note" data-k="${r.i}">Закрыть</button></div></form>` : ''}</article>`; };
const vmeta = v => `<div class="meta"><span>${v.d ? 'Опубликовано ' : ''}${dt(v.d)}</span><span>${CAT[v.c]}</span>${pname(v) && pname(v) !== CAT[v.c] ? `<span>${esc(pname(v))}</span>` : ''}<span>${FORM[v.f]}${v.dur ? ', ' + tc(v.dur) : ''}</span></div>`;
const vhead = (v, vi) => `<div class="gh"><h2><a href="#/v/${v.id}">${esc(v.t)}</a></h2>${vmeta(v)}</div>`;
const groups = L => { const m = new Map(); for (const r of L) (m.get(r.v) || m.set(r.v, []).get(r.v)).push(r); return [...m]; };
const sorter = q => `<label class="sort">Порядок <select data-sel="sort">${q ? `<option value="">сначала похожие</option><option value="new" ${S.sort === 'new' ? 'selected' : ''}>сначала новые</option>` : '<option value="">сначала новые</option>'}<option value="old" ${S.sort === 'old' ? 'selected' : ''}>сначала старые</option><option value="many" ${S.sort === 'many' ? 'selected' : ''}>где слов больше</option></select></label>`;
const ordered = g => { if (S.sort === 'new') return g.slice().sort((a, b) => a[0] - b[0]); if (S.sort === 'old') return g.slice().sort((a, b) => (V[a[0]].d || '9') < (V[b[0]].d || '9') ? -1 : 1); if (S.sort === 'many') return g.slice().sort((a, b) => b[1].length - a[1].length); return g; };
const more = (n, t) => n > limit ? `<button class="more" data-act="more">Показать ещё (${nf(n - limit)} ${t})</button>` : '';
const empty = (t, p) => `<div class="empty"><h2>${t}</h2><p>${p}</p>${Object.keys(S).length > 1 ? '<button class="pri" data-act="reset">Сбросить фильтры</button>' : ''}</div>`;
const K = ['who', 'kind', 'gen', 'topic', 'cat', 'prog', 'year', 'mon'];
const best = l => Math.max(...l.map(r => RANK?.get(r)?.o || 0));
const said = q => { const U = units(q); return U.length ? `<p class="said">Ищу: ${U.map(u => `<b>${esc(u.t)}</b>${u.fix ? ' (такого слова в передачах нет, ищу похожее)' : ''}`).join(', ')}</p>` : ''; };
const fitLine = r => { const z = RANK?.get(r); if (!z || units(S.q).length < 2) return ''; return `<div class="fit"><span class="yes">Совпало: ${z.hit.map(u => esc(u.t)).join(', ')}</span>${z.no.length ? `<span>${z.no.map(u => u.k === 'age' ? (!r.y ? 'возраст не назван' : fit(u, r) ? 'возраст близкий' : 'возраст другой') : 'нет: ' + esc(u.t)).join(', ')}</span>` : ''}</div>`; };
// сколько видео на сайте всего: в заголовке только те, где слова знания нашлись
const whole = () => { const t = V.filter(v => v.tr).length; return `<p class="said">Это только видео, где нашлись слова знания. Всего на сайте <a href="#/video"><b>${pl(V.length, 'видео', 'видео', 'видео')}</b></a>, речь расшифрована в ${nf(t)}.</p>`; };
function words() {
  const q = S.q || '', tk = q ? hlw(q) : []; let src = R.filter(r => !M[r.key]?.hide), note = '', ek = ekey(q, page);
  if (q) {
    if (!EX[ek]) { note = '<p class="said">Ищу по полному тексту всех передач…</p>'; const at = location.hash; fulltext(q, page, ek).catch(() => { EX[ek] = []; EX[ek].bad = 1; }).then(() => { if (location.hash === at) render(1); }); }
    const E = EX[ek] || EX[ekey(q, page - 1)]; if (E) { const near = new Map(); for (const r of src) (near.get(r.v) || near.set(r.v, []).get(r.v)).push(r);
      // отрывок не показываем, если то же место уже есть среди слов знания и совпало не хуже
      src = src.concat(E.filter(e => !M[e.key]?.hide && !(near.get(e.v) || []).some(r => r.s - 20 < e.s && e.s < (r.e || r.s) + 20 && rate(q, r).s >= rate(q, e).s - .01)));
      if (E.bad) note = '<p class="said">Полный текст передач сейчас не загрузился, показаны только слова знания. Обновите страницу.</p>'; }
    RANK = ranked(src, q);
  } else RANK = null;
  // соседние места одного видео: оставляем то, где совпало больше
  if (q) { const top = [...RANK].sort((a, b) => b[1].o - a[1].o), keep = {}; for (const [r] of top) { const l = keep[r.v] = keep[r.v] || []; if (l.some(x => Math.abs(x - r.s) < 25)) RANK.delete(r); else l.push(r.s); } }
  const L = filt(src, K), full = q ? L.filter(r => RANK.get(r).full).length : 0; let g = groups(L); const gm = S.kind === 'c';
  if (q) g.forEach(x => x[1].sort((a, b) => RANK.get(b).o - RANK.get(a).o || a.s - b.s)); if (q && !S.sort) g.sort((a, b) => best(b[1]) - best(a[1])); else g = ordered(g);
  const head = q ? (full ? `${pl(full, 'точное совпадение', 'точных совпадения', 'точных совпадений')}${L.length > full ? ` и ещё ${pl(L.length - full, 'похожее', 'похожих', 'похожих')}` : ''}` : L.length ? `Точного совпадения нет, похожих: ${nf(L.length)}` : 'Ничего не нашлось') : `${gm ? pl(L.length, 'общая молитва', 'общие молитвы', 'общих молитв') : pl(L.length, 'слово знания', 'слова знания', 'слов знания')} в ${pl(g.length, 'видео', 'видео', 'видео')}${when()}`;
  return `<div class="cols">${side(src, K)}<section><div class="sum"><h1>${head}</h1>${sorter(q)}</div>${q ? said(q) + also(q) : Object.keys(S).length > 1 ? '' : whole()}${note}<div class="sum">${chips(K)}</div>
  ${g.slice(0, limit).map(([vi, l]) => { const on = new Set(l), n = l.length > (q ? 4 : 8), m = q ? 3 : 6; return `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi, on)}${(n ? l.slice(0, m) : l).map(r => row(r, tk)).join('')}${n ? `<div class="row"><span></span><div><a href="#/v/${V[vi].id}">Все слова этого видео</a> (по запросу ещё ${l.length - m})</div></div>` : ''}</div>`; }).join('') || (note && q && !EX[ek] ? '' : empty('Ничего не нашлось', q ? 'Напишите, что помните: кто, возраст, болезнь. Например: «женщина 50 лет рак желудка».' : 'Уберите часть фильтров.'))}${more(g.length, 'видео')}${q && g.length <= limit && EX[ek]?.left ? `<button class="more" data-act="deep">Искать дальше в полном тексте (ещё ${pl(EX[ek].left, 'место', 'места', 'мест')})</button>` : ''}</section></div>`;
}
function prayers() {
  const k = ['who', 'topic', 'cat', 'prog', 'year', 'mon'], tk = S.q ? hlw(S.q) : []; let note = ''; if (S.q) { RANK = PH[S.q] || ranked(P, S.q); if (!PH[S.q]) { note = '<p class="said">Ищу по всему тексту молитв…</p>'; const q = S.q, at = location.hash; inPrayers(q).catch(() => { PH[q] = ranked(P, q); PH[q].bad = 1; }).then(() => { if (location.hash === at) render(1); }); } else if (RANK.bad) note = '<p class="said">Полный текст сейчас не загрузился, поиск идёт только по началу молитв. Обновите страницу.</p>'; } const L = filt(P, k), g0 = groups(L), g = S.q && !S.sort ? g0.sort((a, b) => best(b[1]) - best(a[1])) : ordered(g0);
  const full = S.q ? L.filter(p => RANK.get(p).full).length : 0, head = S.q ? (full ? `${pl(full, 'молитва', 'молитвы', 'молитв')} с точным совпадением${L.length > full ? ` и ещё ${pl(L.length - full, 'похожая', 'похожих', 'похожих')}` : ''}` : L.length ? `Точного совпадения нет, похожих: ${nf(L.length)}` : 'Ничего не нашлось') : `${pl(L.length, 'молитва', 'молитвы', 'молитв')} в ${pl(g.length, 'видео', 'видео', 'видео')}`;
  if (S.q && PH[S.q] && !RANK.bad) { g.forEach(x => x[1].sort((a, b) => RANK.get(b).o - RANK.get(a).o || a.s - b.s)); const ids = g.slice(0, limit).map(x => V[x[0]].id).filter(id => !TRC[id]), at = location.hash; if (ids.length) needText(ids).then(() => { ids.forEach(id => TRC[id] = TRC[id] || []); if (location.hash === at) render(1); }); }
  // показываем то место молитвы, где совпало больше всего
  const spot = p => { const z = S.q && RANK.get(p); if (!z || z.at === undefined || !z.near || !TRC[V[p.v].id]?.length) return null; return z.cut || (z.cut = excerpt(S.q, p.v, Math.max(p.s - 5, z.at - 25), Math.min(p.e + 5, z.at + DB.step + 25))); };
  return `<div class="cols">${side(P, k)}<section><div class="sum"><h1>${head}${when()}</h1>${sorter(S.q)}</div>${S.q ? said(S.q) + also(S.q) : ''}${note}<div class="sum">${chips(k)}</div>
  ${g.slice(0, limit).map(([vi, l]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi)}${l.map(p => { const c = spot(p); return `<article class="row ${p.a}">${play(vi, c ? c[0] : p.s)}<div><p class="x">${hl(c ? c[1] : p.x, null, tk)}</p>${fitLine(p)}<div class="info"><span class="who">${WHO[p.a]}${p.ah === 'speech' ? ' (по речи)' : ''}</span><span>${c ? `Вся молитва: <a href="${url(V[vi], p.s)}" target="_blank" rel="noopener">${tc(p.s)}–${tc(p.e)}</a>` : `${tc(p.s)}–${tc(p.e)}`}</span>${p.n ? `<span>${pl(p.n, 'слово знания', 'слова знания', 'слов знания')}</span>` : ''}${p.tp.slice(0, 5).map(t => `<button class="tag" data-set="topic" data-val="${t}">${T[t][1]}</button>`).join('')}</div></div></article>`; }).join('')}</div>`).join('') || (note && !PH[S.q] ? '' : empty('Молитв не нашлось', 'Уберите часть фильтров или измените запрос.'))}${more(g.length, 'видео')}</section></div>`;
}
// --- проповеди: готовые темы и поиск любой фразы по полному тексту ---
let TH = null; const TB = {}; window.TM = d => { const m = new Map(); for (const q of d.q) { const k = V[q.v].id + '-t' + q.s; let r = [...(m.get(q.v) || [])].find(r => q.f ? r.f : !r.f && Math.abs(r.s - q.s) < 20); if (r) { if (!r.th.includes(q.k)) r.th.push(q.k); r.parts[q.k] = q; continue; } r = { v: q.v, s: q.s, e: q.e, x: q.x, p: 'q', a: q.a || 'n', g: '', tp: [], th: [q.k], parts: { [q.k]: q }, al: q.al, f: q.f, key: k, i: 'q' + m.size + '-' + q.v + '-' + q.s }; EXR.set(r.i, r); (m.get(q.v) || m.set(q.v, []).get(q.v)).push(r); }
  TH = { t: d.t, r: [...m.values()].flat().sort((a, b) => a.v - b.v || a.s - b.s) }; };
const TW = { kust: 'терн куст загор горящ горел вспыхн', listen: 'слуша переслуш послуша прослуша включ проповед учени', praylisten: 'моли молю слуша проповед', books: 'чита прочита перечит книг', sleep: 'засыпа засн усн сном спать ночь проповед', morning: 'просыпа просн утр начина начни вста', newyear: 'начать начина начн начал вход войд войти вступа год', endyear: 'закры заверш законч заканч провожа итог уходящ год',
  daylisten: 'слуша прослуша включ звуч наушник проповед учени', night: 'ноч засыпа спал слуша проповед', food: 'ужин поужин завтрак обеда пита корм куша духовн пищ хлеб', bible: 'чита прочита изуча перечит библи писани псал глав', dayway: 'день дня провод провест планир цель распоряд моли чита',
  evening: 'вечер засыпа заснут усн сном спать благодар итог законч заверш', mind: 'обнов мышлен ум разум сознан', newmind: 'измен меня поменя нов мышлен мысл', spiritmind: 'дух ума просве очи сердц христ разум', tired: 'устал устае уста изнемо истощ выгор отдых отдохн', stress: 'стресс тревог тревож беспоко нервн' };
// какая готовая тема подходит к запросу
const TQ = [['kust', /куст|тернов|неопалим/], ['praylisten', /мол(ит|ю|ил).*(слуша|пропов)|(слуша|пропов).*мол(ит|ю|ил)/], ['night', /ноч/], ['evening', /вечер|перед сном|(закр|заверш|законч|заканч|конец|итог|провож)\S*.*(день|дня)/], ['sleep', /засып|засн|усн|перед сном|(^|\s)сон|спать|ночь/], ['food', /ужин|завтрак|пищ|питат|питай|корм|кушат/], ['spiritmind', /просве|дух\S* ума|ум\S* христ/], ['mind', /обнов/], ['newmind', /мышлен|мыслить/], ['tired', /устал|устае|выгор|изнемо|отдых|отдохн/], ['stress', /стресс|тревог|тревож|беспоко|нерв/], ['bible', /библи|писани/], ['daylisten', /(слуша|пропов|включ).*(день|дня)|(день|дня).*(слуша|пропов|включ)/], ['morning', /утр|просып|просн|нач\S* день/], ['dayway', /(провод|провест|прожи|планир|стро|распоряд|цель)\S*.*(день|дня)/], ['endyear', /(закр|заверш|законч|заканч|итог|провож|конец)\S*.*год/], ['newyear', /(нач|войт|вход|вступ|встреч)\S*.*год|новый год/], ['books', /книг/], ['listen', /слуша|пропов/]];
const themeOf = q => { const n = norm(q); return TH && TQ.filter(([k, x]) => x.test(n) && TH.r.some(r => r.th.includes(k))).slice(0, 2).map(x => x[0]); };
const srow = (r, tk) => { const m = M[r.key], v = V[r.v], c = S.theme && r.parts?.[S.theme] || r, al = (r.al || []).slice(0, 4).map(([vi, s]) => `<a href="${url(V[vi], s)}" target="_blank" rel="noopener">${esc(dt(V[vi].d))}, ${tc(s)}</a>`).join('; ');
  return `<article class="row ${r.a || 'n'}">${play(r.v, c.s)}<div><p class="x">${hl(c.x, null, tk)}</p><div class="info"><span class="who">${r.a && r.a !== 'n' ? WHO[r.a] : 'Кто говорит, не определено'}</span>${r.f ? '<span class="whole">Вся передача об этом</span>' : ''}${(r.th || []).filter(k => k !== S.theme).map(k => `<button class="tag" data-set="theme" data-val="${k}">${esc(TH.t.find(t => t[0] === k)[1])}</button>`).join('')}<button data-act="copy" data-k="${r.i}">Скопировать</button><button data-act="star" data-k="${r.i}" class="${m?.star ? 'done' : ''}">${m?.star ? 'В отметках' : 'Отметить'}</button><a href="#/v/${v.id}?tab=t">Весь текст</a></div>${al ? `<div class="info"><span>То же самое ещё в видео: ${al}</span></div>` : ''}</div></article>`; };
function sermons() {
  const k = ['who', 'cat', 'prog', 'year', 'mon'], at = location.hash, again = () => { if (location.hash === at) render(1); };
  if (!TH) { if (!TB.bad) { script('data/themes.js').then(ok => { if (!ok || !TH) TB.bad = 1; again(); }); return '<p class="load">Загружаю проповеди…</p>'; } TH = { t: [], r: [] }; }
  const q = S.q ? SM + S.q : '', ek = q && ekey(q, page); let src = TH.r.filter(r => !S.theme || r.th.includes(S.theme)), note = '', tk = S.theme ? TW[S.theme].split(' ') : [];
  if (q) {
    if (!EX[ek]) { note = '<p class="said">Ищу по полному тексту всех проповедей…</p>'; fulltext(q, page, ek).catch(() => { EX[ek] = []; EX[ek].bad = 1; }).then(again); }
    const E = EX[ek] || EX[ekey(q, page - 1)] || []; if (E.bad) note = '<p class="said">Полный текст сейчас не загрузился, поиск идёт только по готовым темам. Обновите страницу.</p>';
    tk = units(q).flatMap(u => [u.s, ...(u.kin || [])]).filter(w => w.length > 2);
    if (!S.theme) src = src.concat(E.map(e => ({ ...e, th: [], a: e.a || 'n' }))); RANK = ranked(src, q);
    const keep = {}; for (const [r] of [...RANK].sort((a, b) => b[1].o - a[1].o)) { const l = keep[r.v] = keep[r.v] || []; if (l.some(x => Math.abs(x - r.s) < 40)) RANK.delete(r); else l.push(r.s); }
  }
  const L = filt(src, k), full = q ? L.filter(r => RANK.get(r).full).length : 0; let g = groups(L);
  if (q) g.forEach(x => x[1].sort((a, b) => RANK.get(b).o - RANK.get(a).o || a.s - b.s)); if (q && !S.sort) g.sort((a, b) => best(b[1]) - best(a[1])); else { g = ordered(g); if (S.theme && !S.sort) g.sort((a, b) => (b[1].some(r => r.f) ? 1 : 0) - (a[1].some(r => r.f) ? 1 : 0)); }
  const nm = S.theme && TH.t.find(t => t[0] === S.theme)?.[1], n = {}; { const R0 = RANK; RANK = null; for (const r of filt(TH.r, k)) for (const x of r.th) n[x] = (n[x] || 0) + 1; RANK = R0; }
  const all = q && !S.theme && !S.who && EX[ek]?.all || 0, head = q ? (full && all > full ? `${pl(all, 'место', 'места', 'мест')} со всеми словами, показаны лучшие ${nf(L.length)}` : full ? `${pl(full, 'место', 'места', 'мест')} со всеми словами${L.length > full ? ` и ещё ${pl(L.length - full, 'похожее', 'похожих', 'похожих')}` : ''}` : L.length ? `Всех слов сразу нет, похожих мест: ${nf(L.length)}` : note ? 'Поиск' : 'Ничего не нашлось') : `${nm ? esc(nm) + ': ' : 'Проповеди: '}${pl(L.length, 'место', 'места', 'мест')}${when()}`;
  const ready = q && !S.theme ? themeOf(S.q) : [];
  return `<div class="cols">${side(src, k)}<section><div class="themes" role="group" aria-label="Готовые темы">${TH.t.map(([x, t]) => `<button data-set="theme" data-val="${x}" aria-pressed="${S.theme === x}" ${n[x] || S.theme === x ? '' : 'disabled'}>${esc(t)} <span>${nf(n[x] || 0)}</span></button>`).join('')}</div>
  <div class="sum"><h1>${head}</h1>${sorter(q)}</div>${q ? said(q) + also(S.q) : S.theme ? '' : '<p class="said">Выберите тему или напишите в поиске любую фразу из проповеди: найдётся место в видео, где она прозвучала.</p>'}${ready.length ? `<p class="said">Готовая подборка: ${ready.map(x => `<a href="#/propovedi?theme=${x}">${esc(TH.t.find(t => t[0] === x)[1])}</a>`).join(', ')}</p>` : ''}${note}<div class="sum">${chips(['theme', ...k])}</div>
  ${g.slice(0, limit).map(([vi, l]) => { const m = q ? 3 : 6; return `<div class="grp">${vhead(V[vi], vi)}${l.slice(0, l.length > m + 1 ? m : l.length).map(r => srow(r, tk)).join('')}${l.length > m + 1 ? `<div class="row"><span></span><div><a href="#/v/${V[vi].id}?tab=t">Весь текст этого видео</a> (подходящих мест ещё ${l.length - m})</div></div>` : ''}</div>`; }).join('') || (note ? '' : empty('Ничего не нашлось', q ? 'Напишите два-три главных слова фразы, например «терновый куст».' : 'Уберите часть фильтров.'))}${more(g.length, 'видео')}${q && !S.theme && g.length <= limit && EX[ek]?.left ? `<button class="more" data-act="deep">Искать дальше в полном тексте (ещё ${pl(EX[ek].left, 'место', 'места', 'мест')})</button>` : ''}</section></div>`;
}
const VX = V.map((v, i) => ({ v: i, h: norm(v.t + ' ' + CAT[v.c] + ' ' + pname(v) + ' ' + (KN0[v.id]?.t || '')), tp: [], a: '', g: '' }));
// слова запроса без коротких предлогов
const qtok = q => { const w = (norm(q).match(/[a-zа-я0-9]+/g) || []).filter(w => w.length > 3 || !LITTLE.has(w)); return toks(w.length ? w.join(' ') : q); };
// названия: сначала где есть все слова, иначе где совпало больше всего
const byTitle = q => { const t = qtok(q), m = new Map(); let top = 0; for (const x of VX) { const n = t.filter(w => has(x.h, w)).length; if (n * 2 >= t.length && n) { m.set(x, { o: n / t.length, full: n === t.length }); top = Math.max(top, n); } } for (const [x, z] of m) if (z.o < top / t.length) m.delete(x); return m; };
// все программы канала: сколько уже в архиве и сколько ещё загружается
function shelf() {
  const n = {}; V.forEach(v => n[v.g] = (n[v.g] || 0) + 1);
  return `<p class="said">Сколько видео уже разобрано из всех на канале. Остальные догружаются постепенно.</p><div class="shelf">${cats.map(([c, t]) => { const l = progs.filter(p => p[2] === c); if (!l.length) return ''; return `<section><h2>${esc(t)}</h2>${l.map(p => { const have = n[p[0]] || 0, all = Math.max(have, p[3]), nm = esc(p[1]), m = `<span>${have === all ? nf(all) : `${nf(have)} из ${nf(all)}`}</span>`; return have ? `<a href="#/video?prog=${p[0]}">${nm}${m}</a>` : `<div>${nm}${m}</div>`; }).join('')}</section>`; }).join('')}</div><h2 class="sub">Все видео, сначала новые</h2>`;
}
const KX = V.map((v, i) => ({ v: i, id: v.id })).filter(x => KN0[x.id] && !KN0[x.id].o).map(x => { const n = KN0[x.id]; return { ...x, h: norm([V[x.v].t, n.t, n.m, ...n.h, ...n.r, ...n.i, CAT[V[x.v].c], pname(V[x.v])].join(' ')), tp: [], a: '', g: '' }; });
const NOTEC = new Set(['service', 'sermon', 'academy', 'college', 'bible', 'summit', 'schools', 'conf', 'series']);
// поиск по всему тексту конспектов: их слова лежат в указателе с пометкой «@»
const KH = {}; KX.forEach(x => x.st = new Set((x.h.match(/[а-яa-z]{3,}/g) || []).map(stem)));
const kheads = q => { const t = qtok(q); return new Map(KX.filter(x => t.every(w => has(x.h, w))).map(x => [x, { o: 1, full: true }])); };
async function inOutlines(q) {
  if (KH[q]) return KH[q]; const U = units(SM + q); if (!U.length) return KH[q] = kheads(q); await expand(U);
  const at = new Map(KX.map(x => [DB.off[x.v], x])), got = new Map(KX.map(x => [x, new Set()])), Z = new Map();
  await Promise.all(U.flatMap(u => [u.s, ...(u.alt || [])].map(async w => { for (const p of await posts('@' + w)) got.get(at.get(p))?.add(u); })));
  for (const x of KX) { const top = U.filter(u => wordIn(x.st, u.s)), hit = U.filter(u => got.get(x).has(u) || top.includes(u)), full = hit.length === U.length; if (hit.length && hit.length * 2 >= U.length) Z.set(x, { full, o: hit.length / U.length + (full ? 1 : 0) + top.length / U.length * .5 }); }
  return KH[q] = Z;
}
// части конспекта, где слова запроса стоят ближе всего
const kspots = (id, q) => { const n = KNF[id]; if (!n) return []; const Q = SM + q;
  return [...n.points.map(p => [p.s, p.h, [p.x, ...(p.l || [])].join(' ')]), ...(n.stories || []).map(p => [p.s, p.h, p.x]), ...n.verses.map(p => [p.s, p.r, p.x]), ...(n.quotes || []).map(p => [p.s, '', '«' + p.x + '»'])]
    .map(a => { const x = a[1] + ' ' + a[2], z = rate(Q, { x, tp: [] }); return [z.hit.length ? z.s + close(Q, x) * .4 : 0, a]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]).sort((a, b) => a[0] - b[0]); };
function outlines() {
  const k = ['cat', 'prog', 'year', 'mon'], q = S.q && qtok(S.q).length ? S.q : '', at = location.hash; let note = '';
  if (q) { RANK = KH[q] || kheads(q); if (!KH[q]) { note = '<p class="said">Ищу по всему тексту конспектов…</p>'; inOutlines(q).catch(() => { KH[q] = kheads(q); KH[q].bad = 1; }).then(() => { if (location.hash === at) render(1); }); } else if (RANK.bad) note = '<p class="said">Указатель сейчас не загрузился, поиск идёт только по заголовкам. Обновите страницу.</p>'; }
  const L = filt(KX, k), full = q ? L.filter(x => RANK.get(x).full).length : 0, g0 = L.map(x => [x.v, [x]]), g = q && !S.sort ? g0.sort((a, b) => best(b[1]) - best(a[1]) || a[0] - b[0]) : ordered(g0), wait = V.filter(v => NOTEC.has(v.c) && v.tr && v.dur >= 600 && !KN0[v.id]).length;
  if (q && KH[q]) { const ids = g.slice(0, limit).map(x => V[x[0]].id).filter(id => KNF[id] === undefined); if (ids.length) Promise.all(ids.map(id => script(`data/k/${id}.js`))).then(() => { ids.forEach(id => KNF[id] = KNF[id] || null); if (location.hash === at) render(1); }); }
  const tk = q ? units(SM + q).flatMap(u => [u.s, ...(u.kin || [])]).filter(w => w.length > 2) : [];
  const head = q ? (full ? `${pl(full, 'конспект', 'конспекта', 'конспектов')} со всеми словами${L.length > full ? ` и ещё ${pl(L.length - full, 'похожий', 'похожих', 'похожих')}` : ''}` : L.length ? `Всех слов сразу нет, похожих: ${nf(L.length)}` : note ? 'Поиск' : 'Ничего не нашлось') : pl(L.length, 'конспект', 'конспекта', 'конспектов');
  return `<div class="cols">${side(KX, k)}<section><div class="sum"><h1>${head}</h1>${sorter(q)}</div>${q ? '' : `<p class="said">Главная мысль, проповедь по частям со временем, истории из жизни, места Писания и вопросы для разбора. Ждут конспекта: ${nf(wait)}.</p>`}${also(q)}${note}<div class="sum">${chips(k)}</div>${g.slice(0, limit).map(([vi]) => { const v = V[vi], n = KN0[v.id], sp = q ? kspots(v.id, q) : []; return `<div class="grp kn"><div class="gh"><h2><a href="#/v/${v.id}?tab=k">${hl(n.t, null, tk)}</a></h2>${vmeta(v)}</div><p>${hl(n.m, null, tk)}</p>${sp.length ? sp.map(([s, h, x]) => `<article class="row">${play(vi, s)}<div>${h ? `<h3>${hl(h, null, tk)}</h3>` : ''}<div class="x">${hl(x, null, tk)}</div></div></article>`).join('') : `<ul>${(n.r.length ? n.r : n.h).slice(0, 4).map(x => `<li>${hl(x, null, tk)}</li>`).join('')}</ul>`}<a class="go" href="#/v/${v.id}?tab=k">Открыть конспект, ${pl(n.h.length, 'часть', 'части', 'частей')}</a></div>`; }).join('') || (note && !KH[q] ? '' : empty('Такого конспекта пока нет', 'Попробуйте другое слово или посмотрите в других разделах.'))}${more(g.length, pl(g.length - limit, 'конспект', 'конспекта', 'конспектов').split(' ').pop())}</section></div>`;
}
// --- тот же запрос в остальных разделах: сколько мест, где есть все слова ---
const AC = {}, SECT = [['/', 'Слова знания'], ['/molitvy', 'Молитвы'], ['/propovedi', 'Проповеди'], ['/konspekty', 'Конспекты'], ['/video', 'Названия видео'], ['/pisanie', 'Места Писания']];
const byRef = q => { const t = qtok(q.replace(/[:.,]/g, ' ')); return t.length ? B.filter(b => t.every(w => has(b.h, w))) : []; };
async function across(q) {
  const n = {}, put = (p, f) => f().then(x => n[p] = x).catch(() => {});
  await Promise.all([put('/', async () => { if (!units(q).length) return 0; await hits(q); return R.filter(r => !M[r.key]?.hide && rate(q, r).full).length; }),
    put('/molitvy', async () => units(q).length ? [...(PH[q] || await inPrayers(q)).values()].filter(z => z.full).length : 0),
    put('/propovedi', async () => units(SM + q).length ? (await hits(SM + q)).list.filter(([vi, , s]) => SERM(vi) && s > .899).length : 0),
    put('/konspekty', async () => [...(await inOutlines(q)).values()].filter(z => z.full).length)]);
  n['/video'] = [...byTitle(q).values()].filter(z => z.full).length; n['/pisanie'] = byRef(q).length; return n;
}
const also = q => { if (!q) return ''; const a = AC[q]; if (!a) { AC[q] = 'wait'; across(q).then(n => { AC[q] = n; if (S.q === q && !S.path.startsWith('/v/')) render(1); }).catch(() => { delete AC[q]; }); }
  if (!a || a === 'wait') return '<p class="also">Смотрю в остальных разделах…</p>'; const l = SECT.filter(([p]) => p !== S.path && a[p]);
  return `<p class="also">${l.length ? `В других разделах: ${l.map(([p, t]) => `<a href="#${p}${tail({ q })}">${t} <b>${nf(a[p])}</b></a>`).join('')}` : 'В других разделах всех этих слов вместе нет.'}</p>`; };
const vref = b => `${b.b} ${b.c}${b.v ? ':' + b.v + (b.v2 && b.v2 !== b.v ? '–' + b.v2 : '') : ''}`;
function outline(vi) {
  const v = V[vi], n = KNF[v.id], said = B.filter(b => b.v0 === vi), pr = pByV.get(vi) || [];
  if (KN0[v.id] && !n) { if (n !== undefined) return '<p>Конспект не загрузился. Обновите страницу.</p>'; script(`data/k/${v.id}.js`).then(() => { if (!KNF[v.id]) KNF[v.id] = null; render(1); }); return '<p>Загружаю конспект…</p>'; }
  const li = (s, h, x, l, id) => `<article class="row"${id ? ` id="${id}"` : ''}>${play(vi, s)}<div>${h ? `<h3>${esc(h)}</h3>` : ''}${x ? x.split('\n').map(y => `<p class="x">${esc(y)}</p>`).join('') : ''}${l?.length ? `<ul>${l.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : ''}</div></article>`, list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const bib = [...said.map(b => [b.s, vref(b), 'Названо в эфире']), ...(n?.verses || []).map(x => [x.s, x.r, x.x || 'Подобрано по цитате или рассказу'])].sort((a, b) => a[0] - b[0]);
  const tail = `${bib.length ? `<h2>Места Писания</h2><div class="grp">${bib.map(b => li(...b)).join('')}</div>` : ''}${pr.length ? `<h2>Молитвы</h2><div class="grp">${pr.map(p => li(p.s, `${WHO[p.a]}, ${tc(p.s)}–${tc(p.e)}`, p.n ? pl(p.n, 'слово знания', 'слова знания', 'слов знания') : '')).join('')}</div>` : ''}`;
  if (!n) return `<div class="outline"><p class="main">Конспект этого видео ещё не написан. Пока здесь опорные места, найденные автоматически.</p>${tail || '<p>Мест Писания и молитв в этом видео не найдено.</p>'}</div>`;
  return `<div class="outline"><h2>${esc(n.theme)}</h2><p class="main">${esc(n.main)}</p><div class="sum"><button class="pri" data-act="kcopy" data-id="${v.id}">Скопировать конспект</button><button class="lnk" data-act="print">Распечатать</button></div>${n.recap?.length ? `<h2>Вспомнить за минуту</h2><div class="grp recap">${list(n.recap)}</div>` : ''}${n.points.length > 5 ? `<h2>Содержание</h2><ol class="toc">${n.points.map((p, i) => `<li><button data-act="kgo" data-id="kp${i}"><span>${esc(p.h)}</span><span>${tc(p.s)}</span></button></li>`).join('')}</ol>` : ''}<h2>Проповедь по частям</h2><div class="grp">${n.points.map((p, i) => li(p.s, p.h, p.x, p.l, 'kp' + i)).join('')}</div>${n.stories?.length ? `<h2>Истории и примеры</h2><div class="grp">${n.stories.map(p => li(p.s, p.h, p.x)).join('')}</div>` : ''}${n.quotes?.length ? `<h2>Фразы, которые стоит запомнить</h2><div class="grp">${n.quotes.map(p => li(p.s, '', '«' + p.x[0].toUpperCase() + p.x.slice(1) + '»')).join('')}</div>` : ''}${tail}${n.do?.length ? `<h2>Что применить</h2>${list(n.do)}` : ''}${n.ask?.length ? `<h2>Вопросы для разбора</h2>${list(n.ask)}` : ''}<p class="by">Конспект составил ${esc(n.by)} по субтитрам, ${dt(n.made)} Рассказы и утверждения принадлежат проповеднику. Перед публикацией сверьте с видео.</p></div>`;
}
const outlineText = id => {
  const vi = V.findIndex(v => v.id === id), v = V[vi], n = KNF[id], sec = (t, a) => a?.length ? ['', t.toUpperCase(), ...a] : [], own = new Set(n.verses.map(x => x.r)), dash = a => (a || []).map(x => '– ' + x);
  return [n.theme, `${v.t}, ${dt(v.d)}`, url(v, 0), '', n.main, ...sec('Вспомнить за минуту', dash(n.recap)), ...sec('Проповедь по частям', n.points.flatMap(p => [`${tc(p.s)} ${p.h}`, ...(p.x ? [p.x] : []), ...dash(p.l), ''])), ...sec('Истории и примеры', (n.stories || []).map(p => `${tc(p.s)} ${p.h}. ${p.x}`)), ...sec('Фразы', (n.quotes || []).map(p => `${tc(p.s)} «${p.x}»`)),
    ...sec('Места Писания', [...n.verses.map(x => `${x.r}${x.x ? '. ' + x.x : ''}`), ...new Set(B.filter(b => b.v0 === vi).map(vref).filter(x => !own.has(x)))]), ...sec('Что применить', dash(n.do)), ...sec('Вопросы для разбора', dash(n.ask))].join('\n').replace(/\n{3,}/g, '\n\n');
};
function videos() {
  const k = ['cat', 'prog', 'year', 'mon'], home = !S.q && !k.some(x => S[x]), near = S.q && qtok(S.q).length; if (near) RANK = byTitle(S.q); const L = filt(VX, k), part = near && L.length && !RANK.get(L[0]).full, g = ordered(L.map(x => [x.v, byV.get(x.v) || []]));
  return `<div class="cols">${side(VX, k)}<section><div class="sum"><h1>${part ? `Точного названия нет, похожих: ${nf(L.length)}` : pl(L.length, 'видео', 'видео', 'видео') + when()}</h1>${sorter()}</div>${also(S.q)}<div class="sum">${chips(k)}</div>${home ? shelf() : ''}${g.slice(0, limit).map(([vi, l]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi) || '<div class="tl" style="height:8px;visibility:hidden"></div>'}<div class="gh" style="padding-bottom:14px"><span class="meta">${l.length ? pl(l.length, 'слово знания', 'слова знания', 'слов знания') : V[vi].tr ? 'Слов знания не найдено' : 'У этого видео нет субтитров на YouTube'}</span>${KN0[V[vi].id] ? `<div class="info"><a href="#/v/${V[vi].id}?tab=k">Конспект</a></div>` : ''}</div></div>`).join('') || empty('Видео с таким названием нет', 'Здесь поиск идёт по названиям. По словам, сказанным в эфире, ищут «Проповеди» и «Слова знания».')}${more(g.length, 'видео')}</section></div>`;
}
test.book = (b, x) => b.b === x;
function verses() {
  const tk = S.q ? qtok(S.q.replace(/[:.,]/g, ' ')) : [], base = S.q ? byRef(S.q) : B, L = base.filter(b => !S.book || b.b === S.book), n = {}; base.forEach(b => n[b.b] = (n[b.b] || 0) + 1);
  const ord = x => { const i = books.indexOf(x.replace(/^\d /, '')); return (i < 0 ? 99 : i) * 10 + (+x[0] || 0); };
  const refs = new Map(); L.forEach(b => { const k = b.b + ' ' + b.c + (b.v2 || b.v ? ':' + b.v : ''); (refs.get(k) || refs.set(k, []).get(k)).push(b); });
  const list = [...refs].sort((a, b) => S.book ? a[1][0].c - b[1][0].c || (a[1][0].v || 0) - (b[1][0].v || 0) : b[1].length - a[1].length);
  return `<div class="cols"><button class="fbtn" data-act="filters">Книги Библии</button><aside class="side" aria-label="Книги Библии"><h2>Книга</h2>${Object.keys(n).sort((a, b) => ord(a) - ord(b)).map(x => `<button class="opt" data-set="book" data-val="${esc(x)}" aria-pressed="${S.book === x}"><span>${esc(x)}</span><span>${n[x]}</span></button>`).join('')}</aside><section><div class="sum"><h1>${pl(refs.size, 'место Писания', 'места Писания', 'мест Писания')}</h1></div>${also(S.q)}<div class="sum">${chips(['book'])}</div>
  ${list.slice(0, limit).map(([k, l]) => `<div class="grp"><div class="gh"><h2>${esc(k)}</h2><div class="meta">${pl(l.length, 'раз', 'раза', 'раз')} в эфире</div></div>${l.slice(0, 5).map(b => `<article class="row">${play(b.v0, b.s)}<div><p class="x">${hl(b.x, null, tk)}</p><div class="info"><a href="#/v/${V[b.v0].id}">${esc(V[b.v0].t)}</a><span>${dt(V[b.v0].d)}</span></div></div></article>`).join('')}</div>`).join('') || empty('Такого места не нашлось', 'Напишите, например, «Исаия 53» или «Псалтирь 90».')}${more(list.length, 'мест')}</section></div>`;
}
function mine() {
  const vix = new Map(V.map((v, i) => [v.id, i])), A = R.concat(Object.values(M).filter(m => m.t && vix.has(m.t[0])).map(m => pseudo(vix.get(m.t[0]), m.t[1], m.t[2]))).sort((a, b) => a.v - b.v || a.s - b.s), L = A.filter(r => M[r.key]?.star || M[r.key]?.note), H = A.filter(r => M[r.key]?.hide), ex = '<div class="sum"><button class="chip" data-act="export">Сохранить отметки в файл</button><button class="chip" data-act="import">Загрузить из файла</button></div><p class="meta">Отметки и свидетельства хранятся в этом браузере. Чтобы передать их другому человеку, сохраните файл.</p>';
  const list = l => groups(l).map(([vi, a]) => `<div class="grp">${vhead(V[vi], vi)}${timeline(V[vi], vi, new Set(a))}${a.map(r => row(r)).join('')}</div>`).join('');
  return `<div class="vid"><div class="sum"><h1>Мои отметки</h1></div>${ex}<br>${L.length ? list(L) : empty('Пока пусто', 'Нажмите «Отметить» или «Добавить свидетельство» под словом знания, и оно появится здесь.')}${H.length ? `<h2>Скрытые: ${H.length}</h2>${list(H)}` : ''}</div>`;
}
function video(id) {
  const vi = V.findIndex(v => v.id === id), v = V[vi]; if (!v) return `<div class="vid">${empty('Видео нет в архиве', 'Возможно, его удалили с канала.')}</div>`;
  const l = (byV.get(vi) || []).filter(r => !M[r.key]?.hide), p = pByV.get(vi) || [], tab = S.tab || (l.length ? 'w' : v.tr ? 't' : 'w'), tb = (k, t) => `<button role="tab" aria-selected="${tab === k}" data-set="tab" data-val="${k}">${t}</button>`; let h = '';
  if (tab === 'w') h = l.length ? `<div class="grp">${l.map(r => row(r)).join('')}</div>` : empty('Слов знания не найдено', v.tr ? 'Посмотрите текст видео: его можно искать по словам.' : 'У этого видео нет субтитров на YouTube.');
  const hasK = KN0[id] || (v.tr && NOTEC.has(v.c) && v.dur >= 600); if (tab === 'k') h = outline(vi);
  if (tab === 'p') h = `<div class="grp">${p.map(x => `<article class="row ${x.a}">${play(vi, x.s)}<div><p class="x">${esc(x.x)}</p><div class="info"><span class="who">${WHO[x.a]}</span><span>${tc(x.s)}–${tc(x.e)}</span></div></div></article>`).join('')}</div>`;
  if (tab === 't') { if (!TRC[id]) { const s = document.createElement('script'); s.src = `data/v/${id}.js?v=${DB.ver}`; s.onload = () => { s.remove(); render(1); }; s.onerror = () => { TRC[id] = []; render(1); }; document.head.append(s); h = '<p>Загружаю текст…</p>'; }
    else h = `<label class="vh" for="tf">Поиск по тексту</label><input class="find" id="tf" placeholder="Найти в этом видео"><div id="trt">${trText(vi, '')}</div>`; }
  return `<div class="vid"><h1>${esc(v.t)}</h1>${vmeta(v)}${timeline(v, vi)}<div class="sum"><a href="${url(v, 0)}" target="_blank" rel="noopener">Открыть на YouTube</a></div><div class="tabs" role="tablist">${tb('w', 'Слова знания: ' + l.length)}${p.length ? tb('p', 'Молитвы: ' + p.length) : ''}${hasK ? tb('k', 'Конспект') : ''}${v.tr ? tb('t', 'Весь текст') : ''}</div>${h}</div>`;
}
const trText = (vi, q) => { const tk = toks(q), a = TRC[V[vi].id], o = []; let c = null;
  for (const [s, t] of a) { if (tk.length) { const n = norm(t); if (tk.every(x => has(n, x))) o.push([s, t]); } else if (c && s - c[0] < 30 && c[1].length < 420) c[1] += ' ' + t; else o.push(c = [s, t]); }
  return o.length ? `<div class="tr">${o.map(([s, t]) => `<a href="${url(V[vi], s)}" target="_blank" rel="noopener">${tc(s)}</a><p>${hl(t, null, tk)}</p>`).join('')}</div>` : '<p>В этом видео таких слов нет.</p>'; };
function render(keep) {
  S = parse(); RANK = null; if (location.hash !== render.h) page = 1; render.h = location.hash; if ($('#q') !== document.activeElement) $('#q').value = S.q || ''; $('#q').placeholder = S.path === '/propovedi' ? 'Например: терновый куст загорелся' : 'Например: женщина 50 лет, рак желудка';
  const y = scrollY, isV = S.path.startsWith('/v/'), op = $('.side.open');
  $('#nav').innerHTML = NAV.map(([p, t]) => `<a href="#${p}${S.path !== p && YP.includes(p) && YP.includes(S.path) ? tail({ year: S.year, mon: S.mon }) : ''}" ${S.path === p ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  main.innerHTML = isV ? video(S.path.slice(3)) : S.path === '/molitvy' ? prayers() : S.path === '/propovedi' ? sermons() : S.path === '/video' ? videos() : S.path === '/konspekty' ? outlines() : S.path === '/pisanie' ? verses() : S.path === '/moi' ? mine() : words();
  if (op && keep !== 2) $('.side')?.classList.add('open');
  scrollTo(0, keep ? y : 0);
}
let last = ''; addEventListener('hashchange', () => { const p = parse().path, same = p === last; last = p; if (!same) limit = 25; opened = null; render(same ? 0 : 2); }); last = parse().path;
$('#sf').addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(), l = ['/', '/molitvy', '/propovedi', '/video', '/konspekty', '/pisanie'].includes(S.path) ? S.path : '/'; limit = 25; const h = '#' + l + tail({ q, ...(YP.includes(l) ? { year: S.year, mon: S.mon } : {}) }); if (location.hash === h) render(); else location.hash = h; });
$('#q').addEventListener('search', e => { if (!e.target.value && S.q) go({ q: '' }); });
main.addEventListener('input', e => { if (e.target.id === 'tf') { const vi = V.findIndex(v => v.id === S.path.slice(3)); clearTimeout(main.t); main.t = setTimeout(() => $('#trt').innerHTML = trText(vi, e.target.value), 150); } });
main.addEventListener('change', e => { const k = e.target.dataset.sel; if (k) go({ [k]: e.target.value }); });
main.addEventListener('submit', e => { e.preventDefault(); const f = e.target, r = R[f.dataset.k] || EXR.get(f.dataset.k), m = M[r.key] || {}; if (r.p === 't') m.t = [V[r.v].id, r.s, r.x]; m.name = f.name.value.trim(); m.note = f.note.value.trim(); if (m.name && !m.note) m.note = 'Без описания'; M[r.key] = m; save(); opened = null; render(1); toast('Свидетельство сохранено'); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const { set, val, act, k } = b.dataset;
  if (set) return go({ path: S.path.startsWith('/v/') && set !== 'tab' ? '/' : S.path, ...(S.path.startsWith('/v/') && set !== 'tab' ? { tab: '' } : {}), ...(set === 'year' ? { mon: '' } : {}), [set]: S[set] === val ? '' : val });
  const r = k !== undefined && (R[k] || EXR.get(k)), mk = () => { const m = M[r.key] = M[r.key] || {}; if (r.p === 't' || r.p === 'q') m.t = [V[r.v].id, r.s, r.x]; return m; };
  if (act === 'kcopy') copy(outlineText(b.dataset.id)); else if (act === 'kgo') { const el = document.getElementById(b.dataset.id); el.scrollIntoView(); el.querySelector('a').focus({ preventScroll: true }); } else if (act === 'print') print(); else if (act === 'more') { limit += 25; render(1); } else if (act === 'deep') { page++; limit += 25; render(1); } else if (act === 'reset') location.hash = S.path; else if (act === 'filters') $('.side').classList.toggle('open');
  else if (act === 'star') { const m = mk(); m.star = !m.star; save(); render(1); } else if (act === 'hide') { const m = mk(); m.hide = !m.hide; save(); render(1); toast(m.hide ? 'Скрыто. Вернуть можно в «Мои отметки»' : 'Возвращено'); }
  else if (act === 'note') { opened = opened === r.key ? null : r.key; render(1); $('.note input')?.focus(); }
  else if (act === 'copy') { const v = V[r.v], t = `${!r.a || r.a === 'n' ? 'Из эфира' : WHO[r.a]}, ${dt(v.d)}\n«${r.x}»\n${v.t}\nС ${tc(r.s)}: ${url(v, r.s)}`; copy(t); }
  else if (act === 'export') { const o = Object.entries(M).filter(([, m]) => m.star || m.note || m.hide), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(o), null, 1)], { type: 'application/json' })); a.download = 'otmetki.json'; a.click(); }
  else if (act === 'import') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); for (const [k, m] of Object.entries(d)) if (m && typeof m === 'object') M[k] = { ...M[k], ...m }; save(); render(1); toast('Отметки загружены'); } catch { toast('Это не файл отметок'); } }; i.click(); }
});
async function copy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Скопировано вместе со ссылкой'); }
$('#foot').innerHTML = `<p>Проверено ${pl(V.length, 'видео', 'видео', 'видео')} из ${nf(DB.total)} подходящих на канале «Миссия Возрождение Мира» (у ${nf(V.filter(v => !v.tr).length)} из них нет субтитров, их разобрать нельзя), обновлено ${dt(DB.built)} Слова знания найдены автоматически по субтитрам YouTube, поэтому в тексте бывают ошибки распознавания: сверяйтесь с видео.</p><p>Кто молится, берётся из названия видео. Пометка «по речи» значит, что имя определено по манере речи и может быть неточным.</p><p>Здесь собраны слова, сказанные в молитве. Это не медицинское подтверждение исцеления и не замена врачу.</p>`;
render();
})();
