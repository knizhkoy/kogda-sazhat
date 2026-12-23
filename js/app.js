// Календарь на сегодня. Один на три части: какая - написано в <body data-razdel>, страницы собирает stranicy.mjs
import { SUTKI, chisla, chislo, ics, krugom, raboty, sejchas, udachnye } from './kalendar.js';
import { KOMNATNYE } from './komnatnye.js';
import { VO_ZNAKE, denLuny, sovet, svetlyjDen } from './luna.js';
import { el, pamyat, vyborMesta } from './mesta.js';
import { SOVETY, grad, mm, poPogode, prognoz, rano } from './pogoda.js';
import { KOROTKO, NE_USPEET_TEPLICA, OCENKA, OS, RAZDELY, cifra, gdeLuna, krasnyj, lunaSvg, polosa, stroki } from './razmetka.js';
import { KULTURY, NAZVANIYA, TEPLICA, TEPLICHNYE } from './sroki.js';

const $ = (id) => document.getElementById(id);
const MES_IM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const DNI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const FAZY = ['Новолуние', 'Первая четверть', 'Полнолуние', 'Последняя четверть'];

const { razdel, koren } = document.body.dataset, DOMA = razdel === 'komnatnye';
const { delo: DELO, luna: LUNA, ne: NE } = RAZDELY[razdel];
// K - из чего выбирают, vsegda - что в списке без выбора, nach - что отмечено у новичка, moya - чьи это работы
const { K, vsegda = [], nach, moya = () => true } = {
  ogorod: { K: KULTURY, nach: ['tomat', 'perec', 'ogurec', 'petuniya', 'morkov', 'kartofel', 'chesnok-ozimyy'], moya: (r) => !TEPLICHNYE.has(r.chto) },
  teplica: { K: KULTURY.filter((k) => k.tepl || k.rano), vsegda: [TEPLICA], nach: ['tomat', 'perec', 'ogurec', 'redis'], moya: (r) => TEPLICHNYE.has(r.chto) },
  komnatnye: { K: KOMNATNYE, nach: ['orhideya', 'fialka', 'dekabrist', 'fikus', 'spatifillum', 'zamiokulkas', 'denezhnoe-derevo'] },
}[razdel];
const KLYUCH = razdel === 'ogorod' ? 'kultury' : `kultury-${razdel}`;

const svg = (razmetka) => el('template', { innerHTML: razmetka }).content.firstElementChild;
const chasti = (ms) => { const d = new Date(ms); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
const segodnya = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const izAdresa = () => (/^#\d{4}-\d\d-\d\d$/.test(location.hash) && Date.parse(location.hash.slice(1))) || 0; // #2027-02-14 - так ссылаются страницы месяцев
const denGoda = (n) => chislo(Date.UTC(2027, 0, Math.round(n)));

let M, den = izAdresa() || segodnya(), mesyac = den, dni = null;
let moi = new Set(pamyat.get(KLYUCH) ?? nach);
const moe = (k) => vsegda.includes(k) || moi.has(k.id);

const slovo = (o) => (o < 0 ? NE : OCENKA[o][1]);
const znachok = (o) => el('span', { className: `z z${o}`, textContent: OCENKA[o][0] });
const imya = (k) => (DOMA || vsegda.includes(k) ? k.imya : el('a', { href: `${koren}kultury/${k.id}/`, textContent: k.imya }));
const knopka = (k, da, net) => el('button', { className: 'moe', type: 'button', name: k.id, textContent: moi.has(k.id) ? da : net, ariaPressed: moi.has(k.id), onclick: () => vMoi(k.id) });

/** Прогноз на листке: ночь, день, дождь и что из этого следует для этой части. lunaZa - по Луне день хороший. */
function pogoda(p, nomer, lunaZa) {
  const voz = den > segodnya() + 3 * SUTKI ? 'возможен ' : ''; // дождь дальше трёх дней предсказывают плохо
  const osadki = Math.round(p.mm) ? `, ${voz}${p.max <= 1 ? 'снег' : `дождь ${mm(p.mm)}`}` : '';
  const nochi = [1, 2, 3, 4].map((n) => naDen(den + n * SUTKI)?.min).filter((x) => x != null);
  const T = SOVETY[razdel](p, M, nomer, { lunaZa, nochi }).filter(Boolean);
  return el('p', { className: 'l-pogoda' }, `${DOMA ? 'За окном' : M.imya}: ночью ${grad(p.min)}, днём ${grad(p.max)}${osadki}`, ...T.map(([className, textContent]) => el('span', { className, textContent })));
}

/** Комнатным свет важнее погоды. shortcut: 10 часов - наша мерка, в руководствах «зимой»; найдётся число - поменять здесь и в пояснении на странице. */
const MALO_SVETA = 10;
const svet = (h) => el('p', { className: 'l-pogoda' }, h < 0.01 ? 'Полярная ночь' : h > 23.99 ? 'Полярный день' : `Светлый день ${Math.floor(h)} ч ${Math.floor((h % 1) * 60)} мин`,
  h < MALO_SVETA ? el('span', { className: 'delaj', textContent: 'Света мало, растения отдыхают: поливайте реже, без нужды не пересаживайте' }) : null);
const naDen = (t) => dni?.[new Date(t).toISOString().slice(0, 10)];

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
  const S = [false, true].map((koreshki) => sovet(l, koreshki).ocenka), p = naDen(den), h = DOMA && svetlyjDen(M.lat, den + SUTKI / 2);
  L.replaceChildren(
    el('div', { className: 'l-mes' }, el('span', { textContent: MES_IM[m - 1] }), el('span', { textContent: g })),
    svg(cifra(d)),
    el('p', { className: 'l-den', textContent: DNI[new Date(den).getUTCDay()] }),
    el('div', { className: 'l-nebo' }, svg(lunaSvg(l.ugol)), el('div', {}, el('b', { textContent: l.faza ? `${FAZY[l.faza.nomer]} в ${l.faza.vremya}` : l.rastet ? 'Луна растёт' : 'Луна убывает' }), gdeLuna(l))),
    el('p', { className: 'l-delo', textContent: DOMA && h < MALO_SVETA ? 'Если пересадка нужна, по Луне' : DELO }), // иначе «можно» спорит с «без нужды не пересаживайте»
    el('ul', { className: 'l-sov' }, ...S.map((o, i) => el('li', {}, znachok(o), el('span', {}, el('b', { textContent: `${LUNA[i][0]}: ${slovo(o)}` }), el('small', { textContent: LUNA[i][1] }))))), // примеры отдельно: «можно — картофель» в декабре читали бы как совет
    DOMA ? svet(h) : '',
    p ? pogoda(p, Math.round((den - Date.UTC(g, 0, 1)) / SUTKI) + 1, S.some((o) => o > 0)) : '',
  );
  $('segodnya').disabled = den === segodnya();
  $('nazad').textContent = `‹ ${chislo(den - SUTKI)}`;
  $('vpered').textContent = `${chislo(den + SUTKI)} ›`;
}

const poLune = (r) => { const u = udachnye(r, den, M.chas); return u.length ? ` · по Луне удачны ${chisla(u)}` : ''; };

function delo(r, pora) {
  const p = pora && poPogode(r, dni, den, segodnya(), M.chas);
  const srok = !pora ? `${chislo(r.s)} – ${chislo(r.po)}` : r.s > den ? `обычно с ${chislo(r.s)}` : `${r.po < den ? 'обычно ' : ''}до ${chislo(r.po)}`;
  const li = el('li', { className: 'delo' },
    el('span', {}, el('b', {}, imya(r.k)), ' ', el('span', { className: 'chto', textContent: NAZVANIYA[r.chto] })),
    el('span', { className: 'srok', textContent: `${srok}${poLune(r)}${r.k.svet && r.chto.startsWith('rassada') ? ' · семена не засыпать' : ''}` }),
    vsegda.includes(r.k) ? null : knopka(r.k, 'В моём году', 'В мой год'));
  if (r.tekst) li.append(el('p', { className: 'tekst', textContent: r.tekst }));
  if (pora) li.append(el('span', { className: 'shkala', ariaHidden: true }, el('i', { style: `width:${Math.max(4, Math.min(100, ((den - r.s) / (r.po - r.s)) * 100))}%` })));
  if (p) li.append(el('p', { className: `pogoda p${p.o}` }, el('b', { textContent: p.glavnoe }), ` ${p.tekst}`));
  li.style.setProperty('--c', `var(--${r.chto})`);
  return li;
}

/** Комнатное растение одной карточкой: полив, всё, чему сейчас пора, и что дальше. */
function cvetok(k) {
  const g = chasti(den)[0], R = [...raboty(M, g, [k]), ...raboty(M, g + 1, [k])];
  const teper = R.filter((r) => r.s <= den && den <= r.po), dalshe = R.filter((r) => r.s > den && !krugom(r)).sort((a, b) => a.s - b.s)[0];
  const stroka = (chto, srok, tekst) => el('li', { style: `--c:var(--${chto})` }, el('b', { textContent: NAZVANIYA[chto] ?? 'полив' }), srok && el('span', { textContent: ` ${srok}` }), el('p', { textContent: tekst }));
  return el('li', { className: 'delo cvetok' }, el('b', { textContent: k.imya }), knopka(k, 'Есть дома', 'Добавить'), k.ili ? el('span', { className: 'srok', textContent: k.ili }) : null,
    el('ul', {}, ...(teper.some((r) => r.chto === 'pokoj') ? [] : [stroka('poliv', '', k.poliv)]), ...teper.map((r) => stroka(r.chto, krugom(r) ? 'весь год' : `до ${chislo(r.po)}${poLune(r)}`, r.tekst))),
    el('p', { className: 'dalshe', textContent: `Дальше: ${NAZVANIYA[dalshe.chto]} с ${chislo(dalshe.s)}` }));
}

/** Сначала своё, потом остальное; чужое, кроме vidno строк, - под «ещё», иначе в апреле список на тридцать строк. */
function spisok(L, kartochka, vidno, k = (x) => x.k) {
  const svoi = L.filter((x) => moe(k(x))), chuzhie = L.filter((x) => !moe(k(x)));
  const n = svoi.length ? vidno : 5, pod = chuzhie.length > n + 1 ? chuzhie.slice(n) : [], R = [...svoi, ...chuzhie.slice(0, pod.length ? n : n + 1)].map(kartochka); // одну строку под «ещё» не прячем
  const imena = [...new Set(pod.map((x) => k(x).imya))];
  if (pod.length) R.push(el('li', {}, el('details', { className: 'esche' }, el('summary', { textContent: `Ещё ${pod.length}: ${imena.slice(0, 4).join(', ')}${imena.length > 4 ? '…' : ''}` }), el('ul', {}, ...pod.map(kartochka)))));
  return R;
}

const zagolovok = () => `${DOMA ? 'Комнатные' : M.imya}: что\u00a0пора ${razdel === 'teplica' ? 'в\u00a0теплице' : 'делать'}`; // неразрывные пробелы: иначе на телефоне строка кончается на «что»
const KLIMAT = {
  ogorod: () => `Заморозки у земли здесь бывают в среднем до ${denGoda(M.v2_50)}, а с ${denGoda(M.v2_90)} почти безопасно. Осенью первый — около ${denGoda(M.o2_50)}.`
    + (M.do_stancii > 120 ? ` Ближайшая метеостанция в ${M.do_stancii} км, поэтому сроки примерные.` : ' В низине и за городом холоднее.'),
  teplica: () => {
    const { teplica: t, vysadka: v } = Object.fromEntries(raboty(M, 2027, [KULTURY[0]]).map((r) => [r.chto, chislo(r.s)]));
    return `${t ? `Томаты в теплицу здесь сажают обычно с ${t}, а в открытый грунт — ${v ? `с ${v}` : 'не сажают: лето короткое'}.` : 'Лето здесь слишком холодное даже для теплицы.'} Днём на солнце в теплице на 5–20° теплее, чем на улице, а ночью почти так же холодно.`;
  },
  komnatnye: () => `${M.tv8 ? `Топят здесь обычно с ${denGoda(M.to8 + 5)} по ${denGoda(M.tv8 + 5)}` : 'Топят здесь почти круглый год'}. В это время воздух сухой, и кончики листьев буреют: держите цветы подальше от батареи и включайте увлажнитель. Опрыскивание помогает всего на несколько минут.`,
}[razdel];

function dela() {
  $('z-pora').textContent = `${zagolovok()}${den === segodnya() ? '' : `, ${chislo(den)}`}`;
  $('klimat').textContent = KLIMAT();
  if (DOMA) return $('pora').replaceChildren(...spisok(K, cvetok, 0, (k) => k));
  const { pora, skoro, proshlo } = Object.fromEntries(Object.entries(sejchas(M, den, 30, [...vsegda, ...K])).map(([chto, L]) => [chto, L.filter(moya)]));
  const uzhe = skoro.filter((r) => rano(r, dni, den, M));
  const R = [...pora, ...uzhe, ...proshlo.filter((r) => poPogode(r, dni, den, segodnya(), M.chas))]; // без прогноза - только обычные сроки
  $('pora').replaceChildren(...(R.length ? spisok(R, (r) => delo(r, true), 2) : [el('li', { className: 'podpis', textContent: 'Сейчас по срокам сеять и сажать нечего.' })]));
  $('skoro').replaceChildren(...spisok(skoro.filter((r) => !uzhe.includes(r)), (r) => delo(r, false), 2));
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
    b.setAttribute('aria-label', `${chislo(t)}, Луна в ${VO_ZNAKE[l.znak]}: ${slovo(s.ocenka)}`);
    if (d === 1) b.style.gridColumnStart = otstup + 1;
    yach.push(b);
  }
  $('setka').replaceChildren(...yach);
}

/** Сезон на экране - с декабря по ноябрь: рассаду начинают сеять ещё до Нового года. */
const sezon = () => { const [g, m] = chasti(den); return m === 12 ? g + 1 : g; };

function god() {
  const g = sezon(), L = K.filter((k) => moi.has(k.id));
  $('skolko').textContent = `— выбрано ${L.length}`;
  $('god').innerHTML = OS + [...vsegda, ...L].map((k) => {
    const R = raboty(M, g, [k]).filter(moya), osen = raboty(M, g + 1, [k]).filter((r) => moya(r) && r.s < Date.UTC(g, 11, 1)); // отдых и уборка снега начинаются осенью, а записаны за следующий год
    return `<div class="god-r"><b>${imya(k).outerHTML ?? k.imya}</b>${polosa(M, g, [...R, ...osen], den, DOMA ? [M.tv8 + 5 || 366, M.to8 + 5 || 366] : undefined)}${stroki(R, razdel === 'teplica' ? NE_USPEET_TEPLICA : undefined)}</div>`;
  }).join('');
  $('god-legenda').hidden = $('ics').disabled = !L.length && !vsegda.length;
}

function spisokKultur() {
  const vidy = [...new Set(K.map((k) => k.vid))];
  $('kultury').replaceChildren(...vidy.flatMap((v) => [el('h3', { textContent: v }), el('div', {}, ...K.filter((k) => k.vid === v).map((k) => knopka(k, k.imya, k.imya)))]));
}

function vMoi(id) {
  if (!moi.delete(id)) moi.add(id);
  pamyat.set(KLYUCH, [...moi]);
  const gde = document.activeElement?.closest('#kultury') ? '#kultury' : 'main';
  dela(); god(); spisokKultur();
  document.querySelector(`${gde} [name="${id}"]`)?.focus({ preventScroll: true });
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
  const R = raboty(M, sezon(), [...vsegda, ...K.filter((k) => moi.has(k.id))]).filter((r) => moya(r) && !krugom(r) && r.po >= segodnya());
  const a = el('a', { href: URL.createObjectURL(new Blob([ics(R, M.imya, M.chas, location.origin + location.pathname)], { type: 'text/calendar' })), download: `${razdel}-${sezon()}.ics` });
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
