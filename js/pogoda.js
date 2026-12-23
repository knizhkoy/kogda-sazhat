// Прогноз на 9-10 дней (Норвежский метеоинститут, api.met.no, CC BY 4.0, можно и для платных сайтов, ключ не нужен)
// и что он меняет в плане работ. Без страницы: проверяется в proverki/pogoda.test.mjs
import { SUTKI, chislo, udachnye } from './kalendar.js';
import { pamyat } from './mesta.js';
import { V_TEPLICU } from './sroki.js';

const KLYUCH = 'pogoda-2';
const klyuch = (ms) => new Date(ms).toISOString().slice(0, 10);
export const mm = (x) => `${Math.round(x)}\u00a0мм`; // число не отрывать от слова
export const grad = (t) => `${Math.round(t) > 0 ? '+' : ''}${Math.round(t)}°`.replace('-', '−');

/** Погода по дням места: min, max, mm осадков, veter и solnce (хоть немного) - только днём. chas - сдвиг от Гринвича. */
export function poDnyam(json, chas) {
  const d = {};
  for (const { time, data } of json.properties.timeseries) {
    const ms = Date.parse(time) + chas * 3600e3, t = data.instant.details, h = new Date(ms).getUTCHours();
    const den = (kogda) => (d[klyuch(kogda)] ??= { min: Infinity, max: -Infinity, mm: 0, veter: 0 });
    const zapis = (x, v) => { if (v != null) { x.min = Math.min(x.min, v); x.max = Math.max(x.max, v); } };
    zapis(den(ms), t.air_temperature);
    if (h >= 8 && h <= 20) {
      const x = den(ms);
      x.veter = Math.max(x.veter, t.wind_speed ?? 0);
      x.solnce = !!x.solnce || t.cloud_area_fraction < 70;
    }
    // отрезок относим к дню, где его середина. Осадки двое с половиной суток идут по часам, дальше по шесть: берём что-то одно, чтобы не сложить дважды
    const sh = data.next_6_hours?.details;
    if (sh) { zapis(den(ms + 3 * 3600e3), sh.air_temperature_min); zapis(den(ms + 3 * 3600e3), sh.air_temperature_max); }
    if (data.next_1_hours) den(ms).mm += data.next_1_hours.details.precipitation_amount ?? 0;
    else if (sh) den(ms + 3 * 3600e3).mm += sh.precipitation_amount ?? 0;
  }
  return d;
}

export async function prognoz(m) {
  const gde = `${m.lat},${m.lon}`;
  const est = pamyat.get(KLYUCH);
  if (est?.gde === gde && Date.now() < est.do) return est.dni;
  try {
    const o = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${m.lat}&lon=${m.lon}`);
    if (!o.ok) throw new Error(o.status);
    const dni = poDnyam(await o.json(), m.chas);
    pamyat.set(KLYUCH, { gde, do: Date.now() + 3600e3, dni });
    return dni;
  } catch {
    return est?.gde === gde && Date.now() < est.do + 2 * SUTKI ? est.dni : null; // нет сети - прошлый прогноз этого же места, но не старше двух суток
  }
}

// Пороги. Ливень и ветер - наставление Росгидромета РД 52.27.724-2019, тепло для всходов (t в sroki.js) - университет Колорадо,
// ночи, ветер и пасмурный день для рассады - университет Мэриленда, мокрая земля - Пердью, салат в жару - Массачусетс.
// Подогнаны прогоном по погоде 2001-2021 годов в семи городах: «подождите» выпадает на необычный холод, а не на каждую весну
export const LIVEN = 15; // мм за сутки
const DOZHD = 3; // мм: промочит землю на глубину мелкого посева, меньше - «небольшой», полить всё равно надо
export const ZHARA = 30;
const SNEG = 6; // мм воды за сутки: у Росгидромета это уже «сильный снег», на крыше - 6 кг на метр
export const VETER = 10; // м/с в среднем за 10 минут: порывы при этом 15-18, это уже «сильный»
// shortcut: считаем, что за день уходит половина воды, после ливня это хотя бы день; прошедшего дождя прогноз не видит, об этом сказано на странице
const MOKRO = LIVEN / 2;
const NOCH = { vysadka: { holod: -3, polu: 0, teplo: 5, zhara: 7 }, teplica: { teplo: 0, zhara: 2 } }; // на улице ночью холоднее - рассаде рано
const POGODNYE = new Set(['posev', 'posadka', 'osen', 'vysadka', 'teplica', 'posev_teplica']); // у остальных работ день от прогноза не зависит
const MELKIE = new Set(['morkov', 'svekla', 'redis', 'ukrop', 'petrushka', 'salat']);

const V_DEN = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
const vDen = (t) => V_DEN[new Date(t).getUTCDay()];
const srednyaya = (L) => L.reduce((s, x) => s + x.min + x.max, 0) / L.length / 2;

/** День t для работы. o: 2 - хороший, 1 - можно с оговоркой, 0 - лучше подождать; p - почему. */
function ocenit({ k, chto }, dni, t, segodnya) {
  const D = (n) => dni[klyuch(t + n * SUTKI)], est = (...N) => N.filter(D);
  const kogda = (n) => ({ 0: 'сегодня', 1: 'завтра' })[(t - segodnya) / SUTKI + n] ?? vDen(t + n * SUTKI);
  const liven = (n) => `${kogda(n)} ${t + n * SUTKI > segodnya + 3 * SUTKI ? 'возможен ' : ''}${D(n).max <= 1 ? 'снегопад' : 'ливень'}, ${mm(D(n).mm)}`;
  const noch = NOCH[chto]?.[k.st];
  if (noch != null) {
    const n = est(1, 2, 3, 4, 5).reduce((a, b) => (D(b).min < D(a).min ? b : a)), min = Math.round(D(n).min);
    const vNoch = kogda(n) === 'завтра' ? 'этой ночью' : `в ночь ${vDen(t + n * SUTKI).replace(/^во?/, 'на')}`;
    if (min < noch) return { o: 0, p: `${vNoch} ${min < 0 ? 'заморозок, ' : ''}${grad(min)}: ${chto === 'teplica' ? 'для теплицы' : 'рассаде'} нужно не ниже ${grad(noch)}` };
    if (chto === 'teplica' && min <= 3) return { o: 1, p: `${vNoch} ${grad(min)}, и в теплице почти так же: укройте рассаду внутри` };
  } else {
    const sr = Math.round(srednyaya(est(0, 1, 2, 3, 4).map(D)));
    if (chto === 'osen' && sr > k.t) return { o: 0, p: `ещё тепло, в среднем ${grad(sr)}: прорастёт до морозов` };
    if (chto === 'posev_teplica' && sr < k.t - 5) return { o: 0, p: `холодно, в среднем ${grad(sr)}: земля в теплице ещё не прогрелась` };
    if ((chto === 'posev' || chto === 'posadka') && sr < k.t) return { o: 0, p: `холодно, в среднем ${grad(sr)}: для всходов нужно ${grad(k.t)}` };
  }
  const podKryshej = chto.endsWith('teplica');
  if (!podKryshej) {
    if (D(0).mm >= LIVEN) return { o: 0, p: liven(0) };
    if (est(-4, -3, -2, -1).reduce((s, n) => s + D(n).mm * 2 ** n, 0) >= MOKRO) return { o: 0, p: 'земля ещё мокрая после дождя' };
    const n = est(...(chto === 'posev' ? [1, 2, 3] : chto === 'vysadka' ? [1] : [])).find((x) => D(x).mm >= LIVEN);
    if (n) return { o: 0, p: `${liven(n)}: ${chto === 'vysadka' ? 'может побить рассаду' : MELKIE.has(k.id) ? 'может смыть семена' : 'земля возьмётся коркой'}` };
    if (chto === 'vysadka' && D(0).veter >= VETER) return { o: 0, p: `${kogda(0)} сильный ветер, ${Math.round(D(0).veter)}\u00a0м/с` };
  }
  const zhara = Math.max(...est(0, 1, 2).map((n) => D(n).max));
  if (k.id === 'salat' && zhara >= 27) return { o: 0, p: `жара до ${grad(zhara)}: салат в ней не всходит` };
  if (zhara >= ZHARA) return { o: 1, p: `жара до ${grad(zhara)}: ${noch != null ? 'сажайте вечером и притените рассаду' : 'поливайте каждый день, пока не взойдёт'}` };
  if (!podKryshej && D(0).mm >= 5) return { o: 1, p: `${kogda(0)} дождь, ${mm(D(0).mm)}: выберите сухие часы` };
  if (chto !== 'posev' && chto !== 'vysadka') return { o: 2, p: '' };
  const dozhd = est(0, 1).find((n) => D(n).mm >= DOZHD);
  return { o: 2, p: dozhd != null ? `${kogda(dozhd)} дождь: поливать не придётся` : noch != null && D(0).solnce === false ? 'пасмурно: рассада приживётся легче' : '' };
}

/** Работа, которую пора делать в день den: подходит ли погода, а если нет - когда лучше. null - погода тут ни при чём или так далеко не видно. */
export function poPogode(r, dni, den, segodnya, chas) {
  if (!dni || !POGODNYE.has(r.chto)) return null;
  const O = [];
  for (let t = den; dni[klyuch(t)] && dni[klyuch(t + 2 * SUTKI)]; t += SUTKI) O.push({ t, ...ocenit(r, dni, t, segodnya) });
  if (!O.length) return null;
  const naDen = ({ t }) => `${t === segodnya + SUTKI ? 'завтра' : vDen(t)}, ${chislo(t)}`;
  const [s] = O, luchshij = O.find((x) => x.o === 2) ?? O.find((x) => x.o === 1);
  // погода главнее Луны: лунный день называем, только если и погода хороша
  const L = new Set(udachnye({ k: r.k, s: den, po: O.at(-1).t }, den, chas, 99)), oba = O.find((x) => x.o === 2 && L.has(x.t));
  const luna = oba && oba === luchshij ? ', и Луна за' : '';
  const F = s.o === 2 ? [(den === segodnya ? 'Сегодня подходит' : 'День подходит') + luna, s.p]
    : s.o === 1 ? [den === segodnya ? 'Можно сегодня' : 'Можно в этот день', s.p, luchshij.o === 2 ? `лучше ${naDen(luchshij)}${luna}` : '']
    : luchshij ? [`Лучше ${naDen(luchshij)}${luna}`, s.p, luchshij.p]
    : ['Подождите', s.p, 'хорошего дня в прогнозе пока нет'];
  if (oba && !luna) F.push(`и погода, и Луна хороши ${naDen(oba)}`);
  if (r.s > den) F.push('тепло пришло раньше обычного');
  if (r.po < den) F.push('обычный срок прошёл, но ещё не поздно');
  return { o: s.o, glavnoe: F[0], tekst: F.slice(1).filter(Boolean).map((f) => `${f[0].toUpperCase()}${f.slice(1)}.`).join(' ') };
}

/** Срок ещё не подошёл, а тепло уже такое, как обычно через неделю после его начала, и без заморозков. Только стойким и томатам в теплицу: холода ещё вернутся. */
export function rano(r, dni, den, m) {
  const L = [];
  for (let t = den; dni?.[klyuch(t)]; t += SUTKI) L.push(dni[klyuch(t)]);
  const n = (r.s - Date.UTC(new Date(r.s).getUTCFullYear(), 0, 0)) / SUTKI, { t, st } = r.k;
  const mozhno = r.chto === 'vysadka' ? st === 'holod' : r.chto === 'teplica' ? st === 'teplo' : t <= 7;
  return mozhno && L.length > 7 && r.s - den <= 14 * SUTKI && srednyaya(L) >= [8, 10, 12, 15].find((x) => m[`tv${x}`] >= n + 7) && L.every((x) => x.min >= 0);
}

/** Что погода дня значит в огороде, в теплице и дома: [вид плашки, слова]. n - день года, nochi - минимумы этой и трёх следующих ночей.
 *  Теплица: днём на солнце на 5-20° теплее улицы, ночью почти как снаружи (Пердью); от +27° растениям плохо, в солнце открывать всё (RHS).
 *  Дом: ночью ниже +10° заносить, выносить от +13° (RHS); от мороза у окна и от батарей подальше (университет Висконсина). */
export const SOVETY = {
  ogorod: (p, m, n, { lunaZa }) => (n < m.v0_50 - 25 || n > m.o0_50 + 5 ? [] : [ // в саду уже или ещё что-то растёт
    p.min <= 0 ? ['moroz', 'Заморозок: укройте посадки на ночь'] : p.min <= 2 && ['moroz', 'У земли возможен заморозок: укройте посадки'],
    p.mm >= LIVEN && ['moroz', `Ливень: в грунт не сейте и не сажайте${lunaZa ? ', хоть Луна и за' : ''}`],
    p.veter >= VETER && ['moroz', `Сильный ветер, ${Math.round(p.veter)}\u00a0м/с: рассаду не высаживайте`],
    p.max >= ZHARA && ['zhara', 'Жара: поливайте вечером, рассаду притените'],
  ]),
  teplica: (p, m, n) => [
    p.max <= 1 && p.mm >= SNEG && ['moroz', 'Снегопад: счистите снег с теплицы, снаружи и мягкой щёткой'],
    n > V_TEPLICU.teplo(m) && n < m.o0_50 + 10 && p.min <= 3 && ['moroz', `Ночью ${grad(p.min)}, и в теплице почти так же: укройте посадки внутри`],
    p.veter >= VETER && ['moroz', `Сильный ветер, ${Math.round(p.veter)}\u00a0м/с: закрепите двери и форточки`],
    n > m.tv5 - 18 && n < m.to5 && (p.max >= ZHARA ? ['zhara', 'Жара: двери и форточки открыты и ночью, крышу притените']
      : p.max >= 20 || (p.solnce && p.max >= 10) ? ['delaj', p.min >= 14 ? 'Двери и форточки держите открытыми и днём, и ночью' : 'Днём откройте двери и форточки, к вечеру закройте']
      : p.mm >= DOZHD && ['delaj', 'Сыро: проветрите хотя бы час, от сырости заводится серая гниль']),
  ],
  komnatnye: (p, m, n, { nochi }) => {
    const balkon = nochi.length > 2 && n > m.tv15 - 15 && n < m.to10 + 10, min = Math.min(...nochi); // дальше прогноза о ночах не судим
    return [
      p.min <= -15 && ['moroz', 'Мороз: отодвиньте цветы от стекла, форточку над ними не открывайте'],
      p.max >= ZHARA && ['zhara', 'Жара: уберите цветы с южного окна, землю проверяйте каждый день'],
      balkon && (min < 10 ? ['moroz', `Ночью до ${grad(min)}: занесите цветы с балкона`] : min >= 13 && ['delaj', 'Ночи теплее +13°: цветы можно держать на балконе, в тени']),
    ];
  },
};
