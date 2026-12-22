// Куски страниц строкой HTML. Ими пользуются и браузер, и сборщик stranicy.mjs: вид и даты везде одни.
import { CIFRY } from './cifry.js';
import { chisla, chislo, raboty, udachnye } from './kalendar.js';
import { VO_ZNAKE } from './luna.js';
import { KULTURY, NAZVANIYA } from './sroki.js';

export const GOD = 2027; // год готовых страниц: сменить и пересобрать
export const OCENKA = { 1: ['✓', 'хороший день'], 0: ['•', 'можно'], '-1': ['×', 'лучше не сеять'] };
export const KOROTKO = ['Овен', 'Телец', 'Близн.', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорп.', 'Стрел.', 'Козер.', 'Водол.', 'Рыбы']; // полные не влезают в клетку на телефоне
export const PRAZDNIKI = new Set(['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '2-23', '3-8', '5-1', '5-9', '6-12', '11-4']);
export const krasnyj = (ms) => { const d = new Date(ms); return d.getUTCDay() === 0 || PRAZDNIKI.has(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`); };

const KR = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
export const kratko = (ms) => `${new Date(ms).getUTCDate()}\u00a0${KR[new Date(ms).getUTCMonth()]}`;
export const so = (d) => (d === 2 ? 'со' : 'с'); // «со 2 мая»
const odinMesyac = (r) => new Date(r.s).getUTCMonth() === new Date(r.po).getUTCMonth();
/** «6–26 фев», «20 фев – 12 мар», «—» */
export const otDo = (r) => (!r ? '—' : odinMesyac(r) ? `${new Date(r.s).getUTCDate()}–${kratko(r.po)}` : `${kratko(r.s)}\u00a0– ${kratko(r.po)}`);
const tireChisla = (r) => (odinMesyac(r) ? `${new Date(r.s).getUTCDate()}–${chislo(r.po)}` : `${chislo(r.s)} – ${chislo(r.po)}`);

/** Луна рисунком: светлая часть справа у растущей, слева у убывающей. */
export function lunaSvg(u) {
  const rastet = u < 180, k = Math.abs(Math.cos((u * Math.PI) / 180)) * 10;
  const obratno = rastet ? (u < 90 ? 0 : 1) : u > 270 ? 1 : 0;
  return `<svg viewBox="-11 -11 22 22" aria-hidden="true"><circle r="10" class="luna-t"/><path class="luna-s" d="M0-10A10 10 0 0 ${+rastet} 0 10A${k.toFixed(2)} 10 0 0 ${obratno} 0-10Z"/></svg>`;
}

/** «в Козероге», «в Козероге с 01:27», «в Козероге, с 14:05 в Водолее» */
export const gdeLuna = (l) => !l.smena ? `в ${VO_ZNAKE[l.znak]}` : l.smena.znak === l.znak ? `в ${VO_ZNAKE[l.znak]} с ${l.smena.vremya}` : `в ${VO_ZNAKE[l.znak]}, с ${l.smena.vremya} в ${VO_ZNAKE[l.smena.znak]}`;

/** Большое число контурами: своего шрифта ради десяти цифр не грузим. */
export function cifra(n) {
  let x = 0;
  const p = [...String(n)].map((c) => { const [d, w] = CIFRY[c]; const s = `<path transform="translate(${x})" d="${d}"/>`; x += w; return s; });
  return `<svg class="l-cifra" viewBox="0 -735 ${x} 755" role="img" aria-label="${n}">${p.join('')}</svg>`;
}

/** Сезон полосой с декабря по ноябрь: голубое - у земли бывают заморозки, цветное - работы, черта - выбранный день. */
export const OS = `<div class="os" aria-hidden="true">${['дек', 'янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя'].map((t) => `<span>${t}</span>`).join('')}</div>`;
export function polosa(M, g, R, den) {
  const nach = Date.UTC(g - 1, 11, 1), kon = Date.UTC(g, 11, 1);
  const x = (t) => ((Math.min(Math.max(t, nach), kon) - nach) / (kon - nach)) * 100;
  const otr = (s, po, klass, cvet = '') => `<i class="${klass}" style="left:${x(s).toFixed(2)}%;width:${(x(po) - x(s)).toFixed(2)}%${cvet}"></i>`;
  return `<div class="put" aria-hidden="true">${otr(nach, Date.UTC(g, 0, M.v2_90), 'led')}${otr(Date.UTC(g, 0, M.o2_10), kon, 'led')}${
    R.map((r) => otr(r.s, r.po, 'rab', `;--c:var(--${r.chto})`)).join('')}${den ? otr(den, den, 'teper') : ''}</div>`;
}

const NE_USPEET = 'В открытом грунте здесь не успеет: лето короткое.';
/** Строки «посев на рассаду: 15 фев – 7 мар» под полосой. */
export const stroki = (R) => (R.length ? `<ul>${R.map((r) => `<li style="--c:var(--${r.chto})">${NAZVANIYA[r.chto]}: ${otDo(r)}</li>`).join('')}</ul>` : `<p>${NE_USPEET}</p>`);

// ---- блоки, которые на готовых страницах пересчитываются под место человека: (место, что, путь к корню сайта)

/** Страница культуры: сроки и удачные дни. */
export function paket(M, id) {
  const k = KULTURY.find((x) => x.id === id), R = raboty(M, GOD, [k]), vTeplicu = R.filter((r) => r.chto.endsWith('teplica')), vGrunt = R.filter((r) => !vTeplicu.includes(r));
  return `<ul class="sroki">${R.map((r) => {
    const u = udachnye(r, r.s, M.chas, 99);
    return `<li style="--c:var(--${r.chto})"><span>${NAZVANIYA[r.chto]}${k.tepl && r.chto === 'rassada' ? ' для грунта' : ''}</span><b>${tireChisla(r)}</b>${u.length ? `<small>по Луне удачны ${chisla(u)}</small>` : ''}</li>`;
  }).join('')}</ul>${k.rass && !R.some((r) => r.chto === 'vysadka') ? `<p class="podpis">${NE_USPEET}</p>` : ''}${OS}${[vTeplicu, vGrunt].filter((L) => L.length).map((L) => polosa(M, GOD, L)).join('')}`;
}

/** Работы месяца m у этого места; в декабре сеют уже для следующего сезона. */
export function rabotyMesyaca(M, m) {
  const nach = Date.UTC(GOD, m - 1, 1), kon = Date.UTC(GOD, m, 0);
  return [...raboty(M, GOD), ...raboty(M, GOD + 1)].filter((r) => r.s <= kon && r.po >= nach)
    .map((r) => ({ ...r, ot: r.s > nach ? new Date(r.s).getUTCDate() : 0, do_: r.po < kon ? new Date(r.po).getUTCDate() : 0 }));
}

/** Страница месяца: что сеять и сажать. */
export function dela(M, m, koren) {
  const R = rabotyMesyaca(M, +m);
  const vidy = Object.keys(NAZVANIYA).map((chto) => [chto, R.filter((r) => r.chto === chto)]).filter(([, L]) => L.length);
  return vidy.map(([chto, L]) => `<h3 class="vid" style="--c:var(--${chto})">${NAZVANIYA[chto][0].toUpperCase()}${NAZVANIYA[chto].slice(1)}</h3><ul class="vid">${
    L.map((r) => `<li><a href="${koren}kultury/${r.k.id}/">${r.k.imya}</a> <span>${r.ot && r.do_ ? `${so(r.ot)} ${r.ot} по ${r.do_}` : r.ot ? `${so(r.ot)} ${r.ot}-го` : r.do_ ? `до ${r.do_}-го` : 'весь месяц'}</span></li>`).join('')}</ul>`).join('')
    || '<p>По срокам в этом месяце сеять и сажать нечего.</p>';
}

// посев и то, что за ним: рассаду для теплицы и для грунта сеют в разное время, поэтому это разные строки
const PARY = [['rassada_teplica', 'teplica', 'для теплицы'], ['rassada', 'vysadka', 'в открытый грунт'], ['posev', '', 'семенами в грунт'], ['posadka', '', ''], ['osen', '', 'под зиму']];
export function pary(k, M) {
  const R = Object.fromEntries(raboty(M, GOD, [k]).map((r) => [r.chto, r]));
  return PARY.filter(([a]) => (a === 'rassada' ? k.rass : a === 'rassada_teplica' ? k.tepl : k[a])).map(([a, b, pro]) => ({
    k, vid: a, pro: a === 'rassada' && !k.tepl && !k.posev ? '' : a === 'posev' && !k.rass ? '' : pro, posev: R[a], vys: R[b],
  }));
}

/** Общая таблица: все культуры по порядку посева в этом месте. */
export function tablica(M, _, koren) {
  const P = KULTURY.flatMap((k) => pary(k, M)).filter((p) => p.posev).sort((a, b) => a.posev.s - b.posev.s);
  return `<table><thead><tr><th>Культура</th><th>Сеять или сажать</th><th>Высаживать рассаду</th></tr></thead><tbody>${
    P.map((p) => `<tr><th><a href="${koren}kultury/${p.k.id}/">${p.k.imya}</a>${p.pro ? ` <small>${p.pro}</small>` : ''}</th><td>${otDo(p.posev)}</td><td>${otDo(p.vys)}</td></tr>`).join('')}</tbody></table>`;
}
