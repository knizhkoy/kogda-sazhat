// Схема посадки и подсчёт семян строкой HTML: ими пользуются и браузер (uchastok.js), и сборщик stranicy.mjs
import { Bolshaya, NE_USPEET, NE_USPEET_TEPLICA, pary, tireChisla } from './razmetka.js';
import { NA_GRYADKU, SEMENA, V_TEPLICE, kupit } from './semena.js';
import { KULTURY, NAZVANIYA, TEPLICHNYE } from './sroki.js';

const KULTURA = Object.fromEntries(KULTURY.map((k) => [k.id, k]));
const mn = new Intl.PluralRules('ru');
export const chisl = (x) => x.toLocaleString('ru');
/** «1 куст», «3 куста», «5 кустов» */
export const shtuk = (n, [odna, dve, pyat]) => `${chisl(n)}\u00a0${{ one: odna, few: dve }[mn.select(n)] ?? pyat}`;
const RYAD = ['ряд', 'ряда', 'рядов'];
export const rasteniya = ({ s, rastenij }) => shtuk(rastenij, s.puchok ? ['кустик', 'кустика', 'кустиков'] : s.kust ? ['куст', 'куста', 'кустов'] : ['растение', 'растения', 'растений']);

// ---- растения сверху, в круге радиусом 1: листья и плод или цветок своего цвета
const venchik = (n, gde, rx, ry, cvet, sdvig = 0) => Array.from({ length: n }, (_, i) => `<ellipse cy="${-gde}" rx="${rx}" ry="${ry}" fill="${cvet}" transform="rotate(${Math.round((i * 360) / n + sdvig)})"/>`).join('');
const RISUNOK = {
  plod: (c) => `${venchik(7, 0.58, 0.27, 0.42, '#3b8442')}${venchik(5, 0.34, 0.24, 0.34, '#67b05a', 20)}${[[0, -0.3], [0.28, 0.2], [-0.28, 0.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".21" fill="${c}"/>`).join('')}`,
  list: (c) => `${venchik(8, 0.55, 0.36, 0.44, '#54955a')}${venchik(6, 0.32, 0.31, 0.36, '#8cc07a', 15)}<circle r=".36" fill="${c}"/>`,
  koren: (c) => `${venchik(7, 0.52, 0.13, 0.48, '#56a552')}<circle r=".3" fill="${c}"/>`,
  cvet: (c) => `${venchik(6, 0.64, 0.2, 0.35, '#4d9450')}${venchik(6, 0.36, 0.25, 0.31, c, 30)}<circle r=".17" fill="#fbe07a"/>`,
};
const risunok = (id) => RISUNOK[SEMENA[id].ris ?? KULTURA[id].gr](SEMENA[id].cvet);
export const znachok = (id) => `<svg class="rast" viewBox="-1 -1 2 2" aria-hidden="true">${risunok(id)}</svg>`;

const o = (x) => +x.toFixed(1);
let nomer = 0; // у каждого узора на странице своё имя
/** Кусок земли с одинаковыми растениями - узором, а не тысячей рисунков. x, y - угол первой клетки, dx, dy - клетка, nx, ny - сколько их. */
function posadki(id, x, y, dx, dy, nx, ny, predel = 1e4) {
  const u = `u${++nomer}`, r = Math.min(dx, dy, predel) * 0.49;
  return nx * ny ? `<pattern id="${u}" patternUnits="userSpaceOnUse" x="${o(x)}" y="${o(y)}" width="${o(dx)}" height="${o(dy)}"><g transform="translate(${o(dx / 2)} ${o(dy / 2)}) scale(${o(r)})">${risunok(id)}</g></pattern><rect x="${o(x)}" y="${o(y)}" width="${o(dx * nx)}" height="${o(dy * ny)}" fill="url(#${u})"/>` : '';
}
const DOSKA = '#c99d69', ZEMLYA = '#614330';
/** Борозды посветлее, по одной на ряд. */
const borozdy = (x1, x2, y, dy, ny, shirina) => `<path d="${Array.from({ length: ny }, (_, i) => `M${o(x1)} ${o(y + dy * (i + 0.5))}H${o(x2)}`).join('')}" stroke="#7d5a42" stroke-width="${o(shirina)}"/>`;

/** Грядка сверху. Длинную показываем не всю: иначе на телефоне она с нитку. */
export function shemaGryadki(g) {
  const { id, s, L, W, ryadov, vRyadu } = g, vidno = Math.min(L, W * 5), f = vidno / 70, obrez = vidno < L;
  const dx = s.norma ? Math.max(s.shag, s.ryad / 2) : s.shag, nx = s.norma ? Math.floor(L / dx) : vRyadu, y0 = (W - ryadov * s.ryad) / 2; // густой посев рисуем строчками
  const zub = Array.from({ length: 9 }, (_, i) => `L${o(vidno - (i % 2) * f * 1.6)} ${o(-f + ((W + 2 * f) * i) / 8)}`).join('');
  return `<svg viewBox="${o(-f)} ${o(-f)} ${o(vidno + (obrez ? f : 2 * f))} ${o(W + 2 * f)}" role="img" aria-label="Грядка сверху: ${shtuk(ryadov, RYAD)}"><rect x="${o(-f)}" y="${o(-f)}" width="${o(L + 2 * f)}" height="${o(W + 2 * f)}" rx="${o(f / 2)}" fill="${DOSKA}"/><rect width="${L}" height="${W}" fill="${ZEMLYA}"/>${borozdy(0, L, y0, s.ryad, ryadov, Math.min(dx, s.ryad) * 0.55)}${posadki(id, (L - nx * dx) / 2, y0, dx, s.ryad, nx, ryadov, 2 * Math.min(W / 2, f + (L - nx * dx + dx) / 2, f + (W - (ryadov - 1) * s.ryad) / 2))}${obrez ? `<path fill="var(--bumaga)" d="M${o(vidno + 1)} ${o(-f - 1)}${zub}V${o(W + f + 1)}H${o(vidno + 1)}Z"/>` : ''}</svg>`;
}

/** Теплица сверху: дверь слева, пунктир - занавеска между огурцами и теми, кто любит сухой воздух. */
const zanaveska = (K) => K.length > 1 && K.at(-1).id === 'ogurec' && K.some((k) => ['tomat', 'perec', 'baklazhan'].includes(k.id));
export function shemaTeplicy({ W, L, G, K }) {
  const f = 9, dver = G.length > 1 ? `<rect x="${1 - f}" y="${W / 2 - 40}" width="${f - 2}" height="80" fill="#fdfdf9" stroke="#35505e" stroke-width="2"/>` : '';
  return `<svg viewBox="${-f} ${-f} ${o(L + 2 * f)} ${o(W + 2 * f)}" role="img" aria-label="Теплица сверху, от двери вглубь: ${K.map((k) => `${KULTURA[k.id].imya.toLowerCase()} — ${k.rastenij}`).join(', ')}"><rect x="${-f / 2}" y="${-f / 2}" width="${o(L + f)}" height="${o(W + f)}" rx="5" fill="#dde6e2" stroke="#6f8c9b" stroke-width="${f}"/>${
    G.map((g) => `<rect x="${g.ot + 2}" y="${o(g.y + 2)}" width="${o(L - g.ot - 4)}" height="${o(g.b - 4)}" rx="3" fill="${ZEMLYA}" stroke="${DOSKA}" stroke-width="5"/>`).join('')}${
    K.map((k) => k.kuski.map((q, i) => borozdy(Math.max(q.x, G[i].ot + 5), Math.min(k.x + k.dl, L - 5), q.y, q.b / q.ryadov, q.ryadov, k.s.shag * 0.55) + posadki(k.id, q.x, q.y, k.s.shag, q.b / q.ryadov, q.vRyadu, q.ryadov)).join('')).join('')}${
    zanaveska(K) ? `<path d="M${o(K.at(-1).x)} 0v${W}" stroke="#fff" stroke-width="5" stroke-dasharray="14 9"/>` : ''}<path d="${Array.from({ length: Math.ceil(L / 100) - 1 }, (_, i) => `M${(i + 1) * 100} 0v${W}`).join('')}" stroke="#ffffff66" stroke-width="2"/>${dver}</svg>`;
}

export const podpisTeplicy = ({ G, prohod, K }) => `Вид сверху${G.length > 1 ? `, дверь слева. ${G.length > 2 ? 'Проходы по' : 'Проход'} ${prohod}\u00a0см` : ''}.${zanaveska(K) ? ' Пунктир — занавеска из плёнки: огурцам нужен влажный воздух, а томатам, перцу и баклажанам суше.' : ''}`;

// ---- слова
const stroka = (c, chto, glavnoe, melko) => `<li style="--c:var(--${c})"><span>${chto}</span><b>${glavnoe}</b>${melko ? `<small>${melko}</small>` : ''}</li>`;
const PAKETIK = ['пакетик', 'пакетика', 'пакетиков'], SEMYA = ['семя', 'семени', 'семян'];

/** Что взять в магазине: «3 пакетика по 15 шт» и мелким - из чего это вышло. */
export function pokupka({ id, s, skolko }) {
  const n = kupit(s, skolko);
  if (s.ed) {
    const [v, ed, imena] = s.ed;
    return ed === 'штука' ? [shtuk(n, imena), ''] : [ed === 'кг' ? `${chisl(n)}\u00a0кг` : shtuk(n, ['головка', 'головки', 'головок']), `${shtuk(skolko, imena)}, в ${ed === 'кг' ? 'килограмме' : 'головке'} их около ${v}`];
  }
  return [`${shtuk(n, PAKETIK)} по\u00a0${chisl(s.pach)}\u00a0${s.norma ? 'г' : 'шт'}`,
    s.norma ? `Нужно ${chisl(skolko)}\u00a0г: на квадратный метр сеют около ${chisl(s.norma)}\u00a0г`
      : `Нужно ${shtuk(skolko, SEMYA)}: ${s.lunka ? 'по два в лунку, слабый росток уберёте' : 'взойдут не все'}${s.ves && s.pach === SEMENA[id].pach ? `. В пакетике ${chisl(s.ves)}\u00a0г их около ${chisl(s.pach)}` : ''}`];
}

/** Сроки этой части: у огорода без теплицы, у теплицы без огорода. */
const sroki = (M, id, teplica) => pary(KULTURA[id], M).filter((p) => TEPLICHNYE.has(p.vid) === teplica && p.vid !== 'posev_teplica');
const nazvanie = (p) => NAZVANIYA[p.vid].replace(' для теплицы', ''); // на странице теплицы это и так ясно
const kogda = (M, id, teplica) => sroki(M, id, teplica).map((p) => (p.posev
  ? stroka(p.vid, Bolshaya(nazvanie(p)), tireChisla(p.posev), p.vys && `${Bolshaya(NAZVANIYA[teplica ? 'teplica' : 'vysadka'])} ${tireChisla(p.vys)}`)
  : stroka(p.vid, Bolshaya(nazvanie(p)), 'не успеет', teplica ? NE_USPEET_TEPLICA : `${NE_USPEET}${V_TEPLICE[id] ? ' Посчитайте <a href="../teplica/semena/">для теплицы</a>.' : ''}`))).join('');

/** Три строки под схемой: сколько поместится, что купить, когда сеять. */
export function itogGryadki(M, g) {
  const { id, s, L, W, ryadov, vRyadu } = g, [kup, kupMelko] = pokupka(g), mezhdu = s.kust ? 'кустами' : 'растениями';
  const pomestitsya = s.norma ? [shtuk(ryadov, RYAD), `Между рядами ${chisl(s.ryad)}\u00a0см, в ряду ${KULTURA[id].gr === 'plod' ? '' : 'после прореживания '}через ${chisl(s.shag)}\u00a0см`]
    : [rasteniya(g), ryadov > 1 ? `${shtuk(ryadov, RYAD)} по ${vRyadu}${s.shag === s.ryad ? `, через ${chisl(s.shag)}\u00a0см во все стороны` : `. Между ${mezhdu} ${chisl(s.shag)}\u00a0см, между рядами ${chisl(s.ryad)}\u00a0см`}` : `Один ряд, между ${mezhdu} ${chisl(s.shag)}\u00a0см`];
  return `<figure class="shema">${shemaGryadki(g)}${L > W * 5 ? `<figcaption>На рисунке первые ${chisl(W / 20)}\u00a0м</figcaption>` : ''}</figure><ul class="sroki">${stroka('rassada', 'Поместится', ...pomestitsya)}${stroka('posadka', 'Купить', kup, kupMelko)}${kogda(M, id, false)}</ul>`;
}
export function itogTeplicy(M, k) {
  const [kup, kupMelko] = pokupka(k), R = k.kuski.map((q) => q.ryadov), raznye = R.some((r) => r !== R[0]);
  return `<ul class="sroki">${stroka('rassada', 'Поместится', k.rastenij ? rasteniya(k) : 'мало места', k.rastenij ? `${raznye ? 'Посередине два ряда, у стен по одному' : R[0] > 1 ? 'По два ряда на грядке' : 'По одному ряду на грядке'}, между ${k.s.kust ? 'кустами' : 'растениями'} ${chisl(k.s.shag)}\u00a0см` : 'Нажмите плюс')}${stroka('posadka', 'Купить', k.rastenij ? kup : '—', k.rastenij ? kupMelko : '')}${kogda(M, k.id, true)}</ul>`;
}

/** Список для магазина. P - [{id, s, skolko}], одинаковые культуры с разных грядок складываем. */
function slozhit(P) {
  const R = new Map();
  for (const { id, s, skolko } of P) if (skolko) R.set(id, { id, s, skolko: +((R.get(id)?.skolko ?? 0) + skolko).toFixed(1) });
  return [...R.values()];
}
export const spisok = (M, P, teplica) => `<table class="pokupki"><thead><tr><th>Что</th><th>Купить</th><th>Сеять или сажать</th></tr></thead><tbody>${slozhit(P).map((p) => `<tr><th>${KULTURA[p.id].imya}</th><td>${pokupka(p)[0]}</td><td>${sroki(M, p.id, teplica).filter((x) => x.posev).map((x) => `${tireChisla(x.posev).replace(/(\d) /g, '$1\u00a0')} ${nazvanie(x).replace(/^\S+ /, '').replace(' ', '\u00a0')}`).join('<br>') || 'здесь не успеет'}</td></tr>`).join('')}</tbody></table>`;
/** Он же простым текстом: отправить себе или в магазин. */
export const spisokTekstom = (M, P, teplica) => slozhit(P).map((p) => `${KULTURA[p.id].imya}: ${pokupka(p)[0]}. ${sroki(M, p.id, teplica).filter((x) => x.posev).map((x) => `${Bolshaya(nazvanie(x))} ${tireChisla(x.posev)}`).join('. ') || 'Здесь не успеет'}`).join('\n').replaceAll('\u00a0', ' ');

// ---- поля. Числа с пакетика пустые: серым видно, что взято без них
export const okoshko = (imya, podpis, svoystva) => `<label>${podpis}<input name="${imya}" inputmode="decimal" autocomplete="off" ${svoystva}></label>`;
export const svoiPolya = ({ s }, teplica) => `${okoshko('shag', 'Между растениями, см', `placeholder="${chisl(s.shag)}"`)}${teplica ? '' : okoshko('ryad', 'Между рядами, см', `placeholder="${chisl(s.ryad)}"`)}${s.ed ? '' : okoshko('pach', `В пакетике, ${s.norma ? 'граммов' : 'семян'}`, `placeholder="${chisl(s.pach)}"`)}`;
const svoi = (g, teplica) => `<details class="svoi"><summary>На вашем пакетике другие числа?</summary><div class="polya">${svoiPolya(g, teplica)}</div></details>`;

/** Грядка с полями. id - что выбрано, itog - уже посчитанное: его ставит сборщик, в браузере считается сразу. */
export const formaGryadki = (id, itog = '') => `<form class="gryadka"><div class="ryad"><h2>Грядка 1</h2><button class="zakryt" type="button" aria-label="Убрать эту грядку">×</button></div>
<div class="polya"><label class="shire">Что посадить<select name="kultura">${[...new Set(NA_GRYADKU.map((k) => k.vid))].map((v) => `<optgroup label="${Bolshaya(v)}">${NA_GRYADKU.filter((k) => k.vid === v).map((k) => `<option value="${k.id}"${k.id === id ? ' selected' : ''}>${k.imya}</option>`).join('')}</optgroup>`).join('')}</select></label>${okoshko('dlina', 'Длина, м', 'value="5"')}${okoshko('shirina', 'Ширина, м', 'value="1"')}</div>
<div class="itog" aria-live="polite">${itog}</div>
${svoi({ s: SEMENA[id] })}</form>`;
export const metrov = (k) => `${chisl(+(k.dl / 100).toFixed(1))}\u00a0м длины`;
export const formaKultury = (k, itog = '') => `<form class="gryadka" data-id="${k.id}"><div class="ryad"><h2>${znachok(k.id)}${KULTURA[k.id].imya}</h2><div class="listalka"><button type="button" data-kuda="-1" aria-label="${KULTURA[k.id].imya}: меньше места">−</button><b>${metrov(k)}</b><button type="button" data-kuda="1" aria-label="${KULTURA[k.id].imya}: больше места">+</button></div></div>
<div class="itog" aria-live="polite">${itog}</div>
${svoi(k, true)}</form>`;
