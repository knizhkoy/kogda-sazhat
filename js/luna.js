// Луна: долгота, фаза, знак. Формулы Ж. Мееуса (Astronomical Algorithms, гл. 25 и 47), главные члены.
// Сверено с USNO и JPL Horizons за 2027 год: proverki/luna.test.mjs
const R = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
const vek = (ms) => (ms / 86400000 + 2440587.5 + 71 / 86400 - 2451545) / 36525; // юлианские века, с поправкой на земное время

// D, M, M', F, множитель (1e-6 градуса)
const CHLENY = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110],
];

export function dolgotaSolnca(ms) {
  const T = vek(ms);
  const L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T) * R;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return norm(L + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * R));
}

export function dolgotaLuny(ms) {
  const T = vek(ms);
  const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Ms = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T;
  let s = 3958 * Math.sin((119.75 + 131.849 * T) * R) + 1962 * Math.sin((L - F) * R) + 318 * Math.sin((53.09 + 479264.29 * T) * R);
  for (const [d, m, ms1, f, k] of CHLENY) s += k * E ** Math.abs(m) * Math.sin((d * D + m * M + ms1 * Ms + f * F) * R);
  return norm(L + s / 1e6 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * R));
}

/** Сколько часов от восхода до заката: комнатным важнее погоды. 0 - полярная ночь, 24 - полярный день. */
export function svetlyjDen(shirota, ms) {
  const sk = Math.asin(Math.sin(23.44 * R) * Math.sin(dolgotaSolnca(ms) * R)), f = shirota * R;
  const c = (Math.sin(-0.833 * R) - Math.sin(f) * Math.sin(sk)) / (Math.cos(f) * Math.cos(sk));
  return (Math.acos(Math.max(-1, Math.min(1, c))) / R / 180) * 24;
}

/** Угол между Луной и Солнцем: 0 - новолуние, 90 - первая четверть, 180 - полнолуние, 270 - последняя. */
export const ugol = (ms) => norm(dolgotaLuny(ms) - dolgotaSolnca(ms));

export const ZNAKI = ['Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'];
export const VO_ZNAKE = ['Овне', 'Тельце', 'Близнецах', 'Раке', 'Льве', 'Деве', 'Весах', 'Скорпионе', 'Стрельце', 'Козероге', 'Водолее', 'Рыбах'];
export const znak = (ms) => Math.floor(dolgotaLuny(ms) / 30);

// Плодородные знаки (1), средние (0) и бесплодные (-1), от Овна до Рыб. Это обычай посевных календарей, а не наука: так и пишем на сайте.
const PLOD = [-1, 1, 0, 1, -1, 0, 1, 1, 0, 1, -1, 1];

/** Что говорит обычай о посеве в этот день. koreshki: true - морковь, лук, картофель; false - всё, что растёт вверх. */
export function sovet(l, koreshki) {
  if (l.faza && l.faza.nomer % 2 === 0) return { ocenka: -1, pochemu: l.faza.nomer ? 'полнолуние' : 'новолуние' };
  if (PLOD[l.znak] < 0) return { ocenka: -1, pochemu: `Луна в ${VO_ZNAKE[l.znak]}` };
  if (l.rastet === koreshki) return { ocenka: 0, pochemu: l.rastet ? 'корешкам лучше убывающая Луна' : 'вершкам лучше растущая Луна' };
  return { ocenka: PLOD[l.znak], pochemu: `Луна в ${VO_ZNAKE[l.znak]}` };
}

/** Момент, когда f(ms) переходит через ноль снизу вверх на отрезке, с точностью до секунды. */
function perehod(f, a, b) {
  while (b - a > 1000) { const c = (a + b) / 2; if (f(c) < 0) a = c; else b = c; }
  return b;
}
const raznost = (x, y) => ((x - y + 540) % 360) - 180;

/** Четыре главные фазы между ot и po: [{ms, faza}], faza: 0 новолуние, 1 первая четверть, 2 полнолуние, 3 последняя четверть. */
export function fazy(ot, po) {
  const r = [];
  for (let t = ot; t < po; t += 6 * 3600e3) {
    const k = Math.floor(ugol(t) / 90);
    const s = ((k + 1) % 4) * 90;
    const kon = Math.min(t + 6 * 3600e3, po);
    if (raznost(ugol(kon), s) >= 0 && raznost(ugol(t), s) < 0) r.push({ ms: perehod((x) => raznost(ugol(x), s), t, kon), faza: s / 90 });
  }
  return r;
}

/** Луна в календарный день: chas - сдвиг от Гринвича. Знак и фаза берутся на полдень, смена знака и точная фаза - отдельно. */
export function denLuny(god, mes, den, chas = 3) {
  const nach = Date.UTC(god, mes - 1, den) - chas * 3600e3;
  const kon = nach + 86400e3;
  const poldn = nach + 43200e3;
  const z0 = znak(nach), z1 = znak(kon - 1000);
  const g = fazy(nach, kon)[0] ?? null;
  const mestnoe = (ms) => new Date(ms + chas * 3600e3).toISOString().slice(11, 16);
  return {
    ugol: ugol(poldn),
    rastet: ugol(poldn) < 180,
    znak: znak(poldn),
    smena: z0 === z1 ? null : { znak: z1, vremya: mestnoe(perehod((x) => raznost(dolgotaLuny(x), z1 * 30), nach, kon)) },
    faza: g && { nomer: g.faza, vremya: mestnoe(g.ms) },
  };
}
