import { SUTKI, chisla, chislo, ics, raboty, sejchas, udachnye } from './kalendar.js';
import { VO_ZNAKE, denLuny, sovet } from './luna.js';
import { el, pamyat, vyborMesta } from './mesta.js';
import { LIVEN, VETER, ZHARA, grad, mm, poPogode, prognoz, rano } from './pogoda.js';
import { KOROTKO, OCENKA, OS, cifra, gdeLuna, krasnyj, lunaSvg, polosa, stroki } from './razmetka.js';
import { KULTURY, NAZVANIYA } from './sroki.js';

const $ = (id) => document.getElementById(id);
const MES_IM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const FAZY = ['Новолуние', 'Первая четверть', 'Полнолуние', 'Последняя четверть'];
const NACHALNYE = ['tomat', 'perec', 'ogurec', 'petuniya', 'morkov', 'kartofel', 'chesnok-ozimyy'];

const svg = (razmetka) => el('template', { innerHTML: razmetka }).content.firstElementChild;
const chasti = (ms) => { const d = new Date(ms); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
const segodnya = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const izAdresa = () => (/^#\d{4}-\d\d-\d\d$/.test(location.hash) && Date.parse(location.hash.slice(1))) || 0; // #2027-02-14 - так ссылаются страницы месяцев

let M, den = izAdresa() || segodnya(), mesyac = den, dni = null;
let moi = new Set(pamyat.get('kultury') ?? NACHALNYE);

const znachok = (o) => el('span', { className: `z z${o}`, textContent: OCENKA[o][0] });
const naStranicu = (k) => el('a', { href: `kultury/${k.id}/`, textContent: k.imya });

/** Прогноз на листке: ночь, день, дождь и что из этого следует для сада. rastyot - в саду уже или ещё что-то растёт; lunaZa - по Луне день хороший. */
function pogoda(p, rastyot, lunaZa) {
  const voz = den > segodnya() + 3 * SUTKI ? 'возможен ' : ''; // дождь дальше трёх дней предсказывают плохо
  const osadki = Math.round(p.mm) ? `, ${voz}${p.max <= 1 ? 'снег' : `дождь ${mm(p.mm)}`}` : '';
  const T = !rastyot ? [] : [
    p.min <= 0 ? ['moroz', 'Заморозок: укройте посадки на ночь'] : p.min <= 2 && ['moroz', 'У земли возможен заморозок: укройте посадки'],
    p.mm >= LIVEN && ['moroz', `Ливень: в грунт не сейте и не сажайте${lunaZa ? ', хоть Луна и за' : ''}`],
    p.veter >= VETER && ['moroz', `Сильный ветер, ${Math.round(p.veter)}\u00a0м/с: рассаду не высаживайте`],
    p.max >= ZHARA && ['zhara', 'Жара: поливайте вечером, рассаду притените'],
  ].filter(Boolean);
  return el('p', { className: 'l-pogoda' }, `${M.imya}: ночью ${grad(p.min)}, днём ${grad(p.max)}${osadki}`, ...T.map(([className, textContent]) => el('span', { className, textContent })));
}

function listok(povorot) {
  const [g, m, d] = chasti(den), l = denLuny(g, m, d, M.chas), L = $('listok');
  if (povorot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const o = L.cloneNode(true);
    o.removeAttribute('id');
    o.classList.add('otorvan');
    o.setAttribute('aria-hidden', 'true');
    Object.assign(o.style, { left: `${L.offsetLeft}px`, top: `${L.offsetTop}px`, width: `${L.offsetWidth}px`, height: `${L.offsetHeight}px` });
    o.addEventListener('animationend', () => o.remove());
    L.after(o);
  }
  L.classList.toggle('krasnyj', krasnyj(den));
  const stroka = (imya, chto, koreshki) => { const s = sovet(l, koreshki); return el('li', {}, znachok(s.ocenka), el('span', {}, el('b', { textContent: `${imya}: ` }), `${OCENKA[s.ocenka][1]} — ${chto}`)); };
  const p = dni?.[new Date(den).toISOString().slice(0, 10)];
  const nomer = Math.round((den - Date.UTC(g, 0, 1)) / SUTKI) + 1;
  L.replaceChildren(
    el('div', { className: 'l-mes' }, el('span', { textContent: MES_IM[m - 1] }), el('span', { textContent: g })),
    svg(cifra(d)),
    el('p', { className: 'l-den', textContent: DNI[new Date(den).getUTCDay()] }),
    el('div', { className: 'l-nebo' }, svg(lunaSvg(l.ugol)), el('div', {}, el('b', { textContent: l.faza ? `${FAZY[l.faza.nomer]} в ${l.faza.vremya}` : l.rastet ? 'Луна растёт' : 'Луна убывает' }), gdeLuna(l))),
    el('ul', { className: 'l-sov' }, stroka('Вершки', 'томаты, зелень, цветы', false), stroka('Корешки', 'морковь, лук, картофель', true)),
    p ? pogoda(p, nomer > M.v0_50 - 25 && nomer < M.o0_50 + 5, [false, true].some((k) => sovet(l, k).ocenka > 0)) : '',
  );
  $('segodnya').disabled = den === segodnya();
  $('nazad').textContent = `‹ ${chislo(den - SUTKI)}`;
  $('vpered').textContent = `${chislo(den + SUTKI)} ›`;
}

function delo(r, pora) {
  const u = udachnye(r, den, M.chas);
  const est = moi.has(r.k.id), p = pora && poPogode(r, dni, den, segodnya(), M.chas);
  const srok = !pora ? `${chislo(r.s)} – ${chislo(r.po)}` : r.s > den ? `обычно с ${chislo(r.s)}` : `${r.po < den ? 'обычно ' : ''}до ${chislo(r.po)}`;
  const li = el('li', { className: 'delo' },
    el('span', {}, el('b', {}, naStranicu(r.k)), ' ', el('span', { className: 'chto', textContent: NAZVANIYA[r.chto] })),
    el('span', { className: 'srok', textContent: `${srok}${u.length ? ` · по Луне удачны ${chisla(u)}` : ''}${r.k.svet && r.chto.startsWith('rassada') ? ' · семена не засыпать' : ''}` }),
    el('button', { className: 'moe', type: 'button', textContent: est ? 'В моём году' : 'В мой год', ariaPressed: est, onclick: () => vMoi(r.k.id) }));
  if (pora) li.append(el('span', { className: 'shkala', ariaHidden: true }, el('i', { style: `width:${Math.max(4, Math.min(100, ((den - r.s) / (r.po - r.s)) * 100))}%` })));
  if (p) li.append(el('p', { className: `pogoda p${p.o}` }, el('b', { textContent: p.glavnoe }), ` ${p.tekst}`));
  li.style.setProperty('--c', `var(--${r.chto})`);
  return li;
}

/** Сначала культуры человека, потом остальные; больше пяти чужих - под «ещё», иначе в апреле список на тридцать строк. */
function spisok(R, pora) {
  const svoi = R.filter((r) => moi.has(r.k.id)), chuzhie = R.filter((r) => !moi.has(r.k.id));
  const vidno = svoi.length ? 2 : 5;
  const L = [...svoi, ...chuzhie.slice(0, vidno)].map((r) => delo(r, pora));
  const pod = chuzhie.slice(vidno);
  if (pod.length) L.push(el('li', {}, el('details', { className: 'esche' }, el('summary', { textContent: `Ещё ${pod.length}: ${[...new Set(pod.map((r) => r.k.imya))].slice(0, 4).join(', ')}…` }), el('ul', {}, ...pod.map((r) => delo(r, pora))))));
  return L;
}

function dela() {
  const { pora, skoro, proshlo } = sejchas(M, den), uzhe = skoro.filter((r) => rano(r, dni, den, M));
  const R = [...pora, ...uzhe, ...proshlo.filter((r) => poPogode(r, dni, den, segodnya(), M.chas))]; // без прогноза - только обычные сроки
  const kogda = den === segodnya() ? '' : `, ${chislo(den)}`;
  $('z-pora').textContent = `${M.imya}: что пора делать${kogda}`;
  $('klimat').textContent = `Заморозки у земли здесь бывают в среднем до ${chislo(Date.UTC(2027, 0, M.v2_50))}, а с ${chislo(Date.UTC(2027, 0, M.v2_90))} почти безопасно. Осенью первый — около ${chislo(Date.UTC(2027, 0, M.o2_50))}.`
    + (M.do_stancii > 120 ? ` Ближайшая метеостанция в ${M.do_stancii} км, поэтому сроки примерные.` : ' В низине и за городом холоднее.');
  $('pora').replaceChildren(...(R.length ? spisok(R, true) : [el('li', { className: 'podpis', textContent: 'Сейчас по срокам сеять и сажать нечего.' })]));
  $('skoro').replaceChildren(...spisok(skoro.filter((r) => !uzhe.includes(r)), false));
  $('z-skoro').hidden = uzhe.length === skoro.length;
}

function setka() {
  const [g, m] = chasti(mesyac), koreshki = document.querySelector('[name=chto]:checked').value === 'koreshki';
  $('mes-imya').textContent = `${MES_IM[m - 1]} ${g}`;
  const n = new Date(Date.UTC(g, m, 0)).getUTCDate(), otstup = (new Date(Date.UTC(g, m - 1, 1)).getUTCDay() + 6) % 7;
  const yach = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((d) => el('span', { textContent: d }));
  for (let d = 1; d <= n; d++) {
    const t = Date.UTC(g, m - 1, d), l = denLuny(g, m, d, M.chas), s = sovet(l, koreshki);
    const b = el('button', { type: 'button', className: `o${s.ocenka}${krasnyj(t) ? ' vyh' : ''}${t === den ? ' tut' : ''}`, onclick: () => { kDnyu(t); $('gvozd').scrollIntoView({ block: 'center' }); } },
      el('b', { textContent: d }), svg(lunaSvg(l.ugol)), el('small', { textContent: KOROTKO[l.znak] }), s.ocenka ? el('i', { textContent: OCENKA[s.ocenka][0] }) : null);
    b.setAttribute('aria-label', `${chislo(t)}, Луна в ${VO_ZNAKE[l.znak]}: ${OCENKA[s.ocenka][1]}`);
    if (d === 1) b.style.gridColumnStart = otstup + 1;
    yach.push(b);
  }
  $('setka').replaceChildren(...yach);
}

/** Сезон на экране - с декабря по ноябрь: рассаду начинают сеять ещё до Нового года. */
const sezon = () => { const [g, m] = chasti(den); return m === 12 ? g + 1 : g; };

function god() {
  const g = sezon(), K = KULTURY.filter((k) => moi.has(k.id));
  $('skolko').textContent = `— выбрано ${K.length}`;
  $('god').innerHTML = OS + K.map((k) => { const R = raboty(M, g, [k]); return `<div class="god-r"><b><a href="kultury/${k.id}/">${k.imya}</a></b>${polosa(M, g, R, den)}${stroki(R)}</div>`; }).join('');
  $('god-legenda').hidden = $('ics').disabled = !K.length;
}

function spisokKultur() {
  const vidy = [...new Set(KULTURY.map((k) => k.vid))];
  $('kultury').replaceChildren(...vidy.flatMap((v) => [el('h3', { textContent: v }), el('div', {}, ...KULTURY.filter((k) => k.vid === v).map((k) =>
    el('button', { type: 'button', className: 'moe', textContent: k.imya, ariaPressed: moi.has(k.id), onclick: () => vMoi(k.id) })))]));
}

function vMoi(id) {
  if (!moi.delete(id)) moi.add(id);
  pamyat.set('kultury', [...moi]);
  const f = document.activeElement?.textContent;
  dela(); god(); spisokKultur();
  [...document.querySelectorAll('.moe')].find((b) => b.textContent === f)?.focus({ preventScroll: true });
}

function kDnyu(t) {
  if (t === den) return;
  const vpered = t > den;
  den = t; mesyac = t;
  listok(vpered); dela(); setka(); god();
}

$('nazad').onclick = () => kDnyu(den - SUTKI);
$('vpered').onclick = () => kDnyu(den + SUTKI);
$('segodnya').onclick = () => kDnyu(segodnya());
addEventListener('hashchange', () => { const t = izAdresa(); if (t) kDnyu(t); });
const naMesyac = (n) => { const [g, m] = chasti(mesyac); mesyac = Date.UTC(g, m - 1 + n, 1); setka(); };
$('mes-nazad').onclick = () => naMesyac(-1);
$('mes-vpered').onclick = () => naMesyac(1);
for (const r of document.querySelectorAll('[name=chto]')) r.onchange = setka;
$('listok').addEventListener('touchstart', ({ target, touches: [{ clientX, clientY }] }) => {
  // конец жеста ловим на самой цели: пришёл прогноз, листок перерисован - до листка событие уже не всплывёт
  target.addEventListener('touchend', ({ changedTouches: [p] }) => {
    const x = p.clientX - clientX, y = p.clientY - clientY;
    if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) kDnyu(den + (x < 0 ? SUTKI : -SUTKI));
  }, { once: true, passive: true });
}, { passive: true });
$('ics').onclick = () => {
  const R = raboty(M, sezon(), KULTURY.filter((k) => moi.has(k.id))).filter((r) => r.po >= segodnya());
  const a = el('a', { href: URL.createObjectURL(new Blob([ics(R, M.imya, M.chas, location.origin + location.pathname)], { type: 'text/calendar' })), download: `sad-${sezon()}.ics` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};

vyborMesta(async (novoe) => {
  M = novoe;
  dni = null;
  listok(); dela(); setka(); god(); spisokKultur();
  const p = await prognoz(M);
  if (p && M === novoe) { dni = p; listok(); dela(); } // пока ждали прогноз, могли выбрать другое место
});
