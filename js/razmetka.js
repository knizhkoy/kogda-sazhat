// Куски страниц строкой HTML. Ими пользуются и браузер, и сборщик stranicy.mjs: вид и даты везде одни.
import { CIFRY } from './cifry.js';
import { chisla, chislo, krugom, raboty, udachnye } from './kalendar.js';
import { VO_ZNAKE, svetlyjDen } from './luna.js';
import { KULTURY, NAZVANIYA, TEPLICA, TEPLICHNYE } from './sroki.js';

export const GOD = 2027; // год готовых страниц: сменить и пересобрать
export const OCENKA = { 1: ['✓', 'хороший день'], 0: ['•', 'можно'], '-1': ['×', 'лучше не сеять'] };
/** Три части календаря, у каждой свой адрес. luna - что по обычаю сеют или пересаживают на растущую Луну и что на убывающую. */
export const RAZDELY = {
  ogorod: { imya: 'Огород', put: '', delo: 'Посев по Луне', luna: [['Вершки', 'томаты, зелень, цветы'], ['Корешки', 'морковь, лук, картофель']], ne: 'лучше не сеять',
    ris: '<path d="M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6ZM12 11c0-4 3-6 7-6 0 4-3 6-7 6ZM3 20h18"/>' },
  teplica: { imya: 'Теплица', put: 'teplica/', delo: 'Посев по Луне', luna: [['Вершки', 'томаты, перец, огурцы'], ['Корешки', 'редис']], ne: 'лучше не сеять',
    ris: '<path d="M3 20v-7a9 9 0 0 1 18 0v7ZM9.500 20v-7h5v7M3 13h18M12 4v9"/>' },
  komnatnye: { imya: 'Комнатные', put: 'komnatnye/', delo: 'Пересадка по Луне', luna: [['Цветы и листья', 'фиалка, фикус, орхидея'], ['Луковицы и клубни', 'гиппеаструм, цикламен']], ne: 'лучше не пересаживать',
    ris: '<path d="M6 14h12l-1.500 7h-9ZM12 14V8M12 10c0-3-2-5-6-5 0 3 2 5 6 5ZM12 8c0-3 2-5 6-5 0 3-2 5-6 5Z"/>' },
};
export const razdely = (koren, tut) => `<nav class="razdely" aria-label="Части календаря">${Object.entries(RAZDELY).map(([id, r]) =>
  `<a href="${koren + r.put || './'}"${id === tut ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${r.ris}</svg>${r.imya}</a>`).join('')}</nav>`;
export const KOROTKO = ['Овен', 'Телец', 'Близн.', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорп.', 'Стрел.', 'Козер.', 'Водол.', 'Рыбы']; // полные не влезают в клетку на телефоне
export const PRAZDNIKI = new Set(['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '2-23', '3-8', '5-1', '5-9', '6-12', '11-4']);
export const krasnyj = (ms) => { const d = new Date(ms); return d.getUTCDay() === 0 || PRAZDNIKI.has(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`); };

const KR = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
export const kratko = (ms) => `${new Date(ms).getUTCDate()}\u00a0${KR[new Date(ms).getUTCMonth()]}`;
export const so = (d) => (d === 2 ? 'со' : 'с'); // «со 2 мая»
export const Bolshaya = (s) => s[0].toUpperCase() + s.slice(1);
const odinMesyac = (r) => new Date(r.s).getUTCMonth() === new Date(r.po).getUTCMonth();
/** «6–26 фев», «20 фев – 12 мар», «весь год», «—» */
export const otDo = (r) => (!r ? '—' : krugom(r) ? 'весь год' : odinMesyac(r) ? `${new Date(r.s).getUTCDate()}–${kratko(r.po)}` : `${kratko(r.s)}\u00a0– ${kratko(r.po)}`);
export const tireChisla = (r) => (odinMesyac(r) ? `${new Date(r.s).getUTCDate()}–${chislo(r.po)}` : `${chislo(r.s)} – ${chislo(r.po)}`);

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

/** Сезон полосой с декабря по ноябрь: голубое - у земли бывают заморозки (у комнатных - топят батареи), цветное - работы, черта - выбранный день. */
export const OS = `<div class="os" aria-hidden="true">${['дек', 'янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя'].map((t) => `<span>${t}</span>`).join('')}</div>`;
export function polosa(M, g, R, den, [vesna, osen] = [M.v2_90, M.o2_10]) {
  const nach = Date.UTC(g - 1, 11, 1), kon = Date.UTC(g, 11, 1);
  const x = (t) => ((Math.min(Math.max(t, nach), kon) - nach) / (kon - nach)) * 100;
  const otr = (s, po, klass, cvet = '') => `<i class="${klass}" style="left:${x(s).toFixed(2)}%;width:${(x(po) - x(s)).toFixed(2)}%${cvet}"></i>`;
  const konec = []; // чем занята каждая дорожка: работы внахлёст идут одна под другой, иначе верхняя закроет нижнюю
  const cvetnye = [...R].sort((a, b) => a.s - b.s).map((r) => {
    let d = konec.findIndex((po) => po < r.s);
    if (d < 0) d = konec.length;
    konec[d] = r.po;
    return otr(r.s, r.po, 'rab', `;--d:${d};--c:var(--${r.chto})`);
  });
  return `<div class="put" style="--n:${konec.length || 1}" aria-hidden="true">${otr(nach, Date.UTC(g, 0, vesna), 'led')}${otr(Date.UTC(g, 0, osen), kon, 'led')}${cvetnye.join('')}${den ? otr(den, den, 'teper') : ''}</div>`;
}

export const NE_USPEET = 'В открытом грунте здесь не успеет: лето короткое.';
export const NE_USPEET_TEPLICA = 'Здесь не успеет даже в теплице: лето короткое.';
/** Строки «посев на рассаду: 15 фев – 7 мар» под полосой. */
export const stroki = (R, net = NE_USPEET) => (R.length ? `<ul>${R.map((r) => `<li style="--c:var(--${r.chto})">${NAZVANIYA[r.chto]}: ${otDo(r)}</li>`).join('')}</ul>` : `<p>${net}</p>`);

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
export function rabotyMesyaca(M, m, kultury = KULTURY) {
  const nach = Date.UTC(GOD, m - 1, 1), kon = Date.UTC(GOD, m, 0);
  return [...raboty(M, GOD, kultury), ...raboty(M, GOD + 1, kultury)].filter((r) => r.s <= kon && r.po >= nach)
    .map((r) => ({ ...r, ot: r.s > nach ? new Date(r.s).getUTCDate() : 0, do_: r.po < kon ? new Date(r.po).getUTCDate() : 0 }));
}

/** Страница месяца: что сеять и сажать. arg - «2 ogorod» или «2 teplica» */
export function dela(M, arg, koren) {
  const [m, razdel] = arg.split(' '), R = rabotyMesyaca(M, +m, [...KULTURY, TEPLICA]).filter((r) => TEPLICHNYE.has(r.chto) === (razdel === 'teplica'));
  const vidy = Object.keys(NAZVANIYA).map((chto) => [chto, R.filter((r) => r.chto === chto)]).filter(([, L]) => L.length);
  const srok = (r) => `<span>${r.ot && r.do_ ? `${so(r.ot)} ${r.ot} по ${r.do_}` : r.ot ? `${so(r.ot)} ${r.ot}-го` : r.do_ ? `до ${r.do_}-го` : 'весь месяц'}</span>`;
  return vidy.map(([chto, L]) => `<h3 class="vid" style="--c:var(--${chto})">${Bolshaya(NAZVANIYA[chto])}${L[0].tekst ? ` ${srok(L[0])}` : ''}</h3>${
    L[0].tekst ? `<p>${L[0].tekst}</p>` : `<ul class="vid">${L.map((r) => `<li><a href="${koren}kultury/${r.k.id}/">${r.k.imya}</a> ${srok(r)}</li>`).join('')}</ul>`}`).join('')
    || `<p>По срокам в этом месяце ${razdel === 'teplica' ? 'в теплице дел нет' : 'сеять и сажать нечего'}.</p>`;
}

// посев и то, что за ним: рассаду для теплицы и для грунта сеют в разное время, поэтому это разные строки
const PARY = [['rassada_teplica', 'teplica', 'для теплицы'], ['rassada', 'vysadka', 'в открытый грунт'], ['posev', '', 'семенами в грунт'], ['posadka', '', ''], ['osen', '', 'под зиму'], ['posev_teplica', '', 'в теплицу']];
export function pary(k, M) {
  const R = Object.fromEntries(raboty(M, GOD, [k]).map((r) => [r.chto, r]));
  return PARY.filter(([a]) => (a === 'rassada' ? k.rass : a === 'rassada_teplica' ? k.tepl : a === 'posev_teplica' ? k.rano : k[a])).map(([a, b, pro]) => ({
    k, vid: a, pro: a === 'rassada' && !k.tepl && !k.posev ? '' : a === 'posev' && !k.rass ? '' : pro, posev: R[a], vys: R[b],
  }));
}

const RASSADA = new Set(['tomat', 'perec', 'baklazhan', 'ogurec', 'kapusta-rannyaya', 'petuniya']); // чью рассаду растят чаще всего
/** Общая таблица огорода или теплицы: все культуры по порядку посева в этом месте. razdel "rassada" - короткая, для страниц про беды рассады. */
export function tablica(M, razdel, koren) {
  const P = KULTURY.flatMap((k) => pary(k, M)).filter((p) => p.posev && (razdel === 'rassada' ? RASSADA.has(p.k.id) && p.vid.startsWith('rassada') : TEPLICHNYE.has(p.vid) === (razdel === 'teplica'))).sort((a, b) => a.posev.s - b.posev.s);
  return `<table><thead><tr><th>Культура</th><th>${razdel === 'rassada' ? 'Сеять' : 'Сеять или сажать'}</th><th>Высаживать рассаду</th></tr></thead><tbody>${
    P.map((p) => `<tr><th><a href="${koren}kultury/${p.k.id}/">${p.k.imya}</a>${p.pro ? ` <small>${p.pro}</small>` : ''}</th><td>${otDo(p.posev)}</td><td>${otDo(p.vys)}</td></tr>`).join('')}</tbody></table>`;
}

/** Сколько длится день в этом месте и сколько часов добавить лампой: рассаде нужно 12–16. */
export const svet = (M) => `<table><thead><tr><th>Середина месяца</th><th>День за окном</th><th>Добавить лампой</th></tr></thead><tbody>${['Январь', 'Февраль', 'Март', 'Апрель'].map((im, i) => {
  const h = Math.round(svetlyjDen(M.lat, Date.UTC(GOD, i, 15, 12)));
  return `<tr><th>${im}</th><td>${h} ч</td><td>${h >= 16 ? 'не нужно' : h >= 12 ? `0–${16 - h} ч` : `${12 - h}–${16 - h} ч`}</td></tr>`;
}).join('')}</tbody></table>`;
