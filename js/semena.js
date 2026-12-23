// Сколько растений поместится на грядке и в теплице и сколько семян купить. Без страницы: проверяется в proverki/semena.test.mjs,
// откуда числа - dannye/semena_istochniki.json
import { KULTURY } from './sroki.js';

// shag, ryad - см между растениями и между рядами; vsh - сколько семян из ста взойдёт самое малое; g - семян в грамме, от и до;
// pach - сколько в самой частой пачке, ves - её граммы, если семена продают на вес; cvet - плод или цветок на схеме
// Считают штуками, а у кого norma - граммами на м²; lunka - семян в лунку, лишний росток убирают; puchok - семян на один кустик рассады; ed - клубни, луковицы, зубки: сколько их в одном кг или в головке
const S = (shag, ryad, vsh, g, pach, cvet, x) => ({ shag, ryad, vsh, g, pach, cvet, ...x });
export const SEMENA = {
  tomat: S(50, 60, 65, [220, 500], 15, '#d63a28', { ves: 0.05, kust: true }),
  perec: S(35, 60, 60, [110, 250], 15, '#f0a818', { ves: 0.1, kust: true }),
  baklazhan: S(45, 60, 60, [210, 390], 30, '#5b2f7d', { ves: 0.1, kust: true }),
  ogurec: S(30, 70, 70, [33, 40], 10, '#f7d747', { lunka: 2 }),
  kabachok: S(70, 80, 80, [7, 11], 15, '#e9dc55', { ves: 2, lunka: 2, kust: true }),
  tykva: S(130, 130, 80, [4, 15], 6, '#ea8424', { ves: 1, lunka: 2 }),
  arbuz: S(70, 150, 80, [7, 23], 10, '#1f5a33', { ves: 1 }),
  dynya: S(70, 150, 75, [35, 42], 35, '#f2c53d', { ves: 1 }),
  'kapusta-rannyaya': S(40, 60, 70, [220, 390], 10, '#dcebb6'),
  'kapusta-pozdnyaya': S(60, 60, 70, [220, 390], 10, '#c6dba4'),
  'cvetnaya-kapusta': S(40, 50, 60, [255, 350], 10, '#fbf4dc'),
  brokkoli: S(40, 50, 60, [300, 315], 10, '#2f6b45'),
  'luk-iz-semyan': S(8, 25, 60, [230, 400], 130, '#d9a441', { ves: 0.5 }),
  'luk-sevok': S(10, 25, 0, 0, 0, '#d9a441', { ed: [250, 'кг', ['луковица', 'луковицы', 'луковиц']] }),
  'luk-porey': S(15, 30, 50, [300, 430], 70, '#eef3df', { ves: 0.2 }),
  'chesnok-ozimyy': S(10, 25, 0, 0, 0, '#efe6ee', { ed: [6, 'головка', ['зубок', 'зубка', 'зубков']] }),
  morkov: S(4, 20, 55, [400, 1200], 2, '#ef8a2e', { norma: 0.5 }),
  svekla: S(10, 25, 60, [40, 90], 3, '#8d2348', { norma: 1.2 }),
  kartofel: S(30, 70, 0, 0, 0, '#f6f0fb', { ris: 'plod', kust: true, ed: [16, 'кг', ['клубень', 'клубня', 'клубней']] }),
  redis: S(5, 10, 65, [88, 140], 2, '#d8375c', { norma: 2 }),
  goroh: S(5, 35, 75, [2, 6], 10, '#d8edb0', { norma: 15 }),
  fasol: S(15, 30, 80, [2, 10], 5, '#fbf6e6', { norma: 8 }),
  kukuruza: S(30, 70, 86, [4, 10], 20, '#f4cf3f', { ves: 5, lunka: 2 }),
  ukrop: S(3, 25, 40, [495, 900], 3, '#e6d94f', { norma: 2 }),
  petrushka: S(15, 25, 45, [500, 700], 2, '#bfe08e', { norma: 0.6 }),
  salat: S(20, 30, 65, [600, 1200], 0.5, '#cdea8f', { norma: 0.3 }),
  bazilik: S(20, 40, 60, [560, 700], 60, '#7b4a8c', { ves: 0.1 }),
  selderey: S(30, 40, 50, [3125, 3125], 300, '#efe9c9', { ves: 0.1 }),
  klubnika: S(20, 30, 60, [2100, 2100], 60, '#d9283a', { ves: 0.03, kust: true }),
  petuniya: S(25, 25, 60, [8575, 9975], 7, '#b8358f'),
  kalibrahoa: S(20, 20, 50, 0, 3, '#ea6a3f'),
  eustoma: S(15, 15, 50, 0, 4, '#8f7fd0'),
  begoniya: S(20, 20, 60, [35000, 70000], 4, '#e4526c'),
  lobeliya: S(15, 15, 70, [24500, 35000], 300, '#3d62cf', { ves: 0.01, puchok: 4 }),
  barhatcy: S(25, 25, 60, [315, 315], 30, '#f29a17', { ves: 0.1 }),
  koleus: S(30, 30, 65, [3500, 4375], 5, '#a02a4c'),
  katarantus: S(30, 30, 60, [735, 735], 5, '#ec86b2'),
  lavanda: S(30, 30, 40, [950, 1085], 100, '#8d78cc', { ves: 0.1 }),
  viola: S(15, 15, 80, [1050, 1400], 5, '#6a48b4'),
  astra: S(25, 25, 70, [420, 420], 125, '#c9559a', { ves: 0.3 }),
  balzamin: S(25, 25, 80, [1400, 2100], 4, '#ef6d88'),
  verbena: S(30, 30, 40, [350, 350], 17, '#b8479d', { ves: 0.05 }),
  gvozdika: S(30, 30, 70, [875, 875], 40, '#dd3f54', { ves: 0.05 }),
  pelargoniya: S(25, 25, 50, [210, 210], 5, '#e03a34'),
  gacaniya: S(20, 20, 60, [420, 420], 4, '#f7b52a'),
  alissum: S(15, 15, 70, [3150, 3150], 150, '#ffffff', { ves: 0.05, puchok: 3 }),
  cinniya: S(30, 30, 60, [70, 210], 30, '#e6554a', { ves: 0.3 }),
  'lvinyy-zev': S(25, 25, 70, [6300, 8050], 7, '#f4a5b8'),
  ageratum: S(20, 20, 80, [7000, 7000], 350, '#8ea6e2', { ves: 0.05 }),
  salviya: S(25, 25, 60, [262, 262], 13, '#d12a26', { ves: 0.05 }),
  tyulpany: S(10, 20, 0, 0, 0, '#dc3030', { ed: [1, 'штука', ['луковица', 'луковицы', 'луковиц']] }),
}; // дихондры нет: её сажают в кашпо, а не на грядку

/** Кто растёт в теплице: шаг в ряду, см; не гуще стольких на м² теплицы; рядов на широкой грядке. Порядок - от двери: огурцам нужен влажный воздух, поэтому они в глубине. */
export const V_TEPLICE = { tomat: [50, 3.2, 2], perec: [35, 5, 2], baklazhan: [45, 5, 2], arbuz: [70, 1, 1], dynya: [50, 1.5, 1], ogurec: [50, 3, 2] };

const vverh = (x, do_ = 1) => Math.ceil(x / do_ - 1e-6) * do_;
/** Сколько рядов или растений ляжет на dlina см, если отступить от края: полшага, но не больше 15 см. */
const lyazhet = (dlina, shag) => Math.max(1, Math.floor((dlina - 2 * Math.min(15, shag / 2)) / shag + 1e-6) + 1);

/** Сколько семян (или граммов, клубней, луковиц) нужно на столько растений или квадратных метров. */
export const semyan = (s, rastenij, m2 = 0) => (s.ed ? rastenij : s.norma ? +vverh(s.norma * m2, 0.1).toFixed(1) : s.lunka ? rastenij * s.lunka : vverh((rastenij * (s.puchok ?? 1) * 100) / s.vsh));
/** Сколько купить: пачек, а клубней и луковиц - килограммов, головок или штук. */
export const kupit = (s, skolko) => { const x = skolko / (s.ed?.[0] ?? s.pach); return vverh(x, s.ed?.[1] === 'кг' && x < 10 ? 0.5 : 1); };

/** Одна грядка, размер в метрах. Ряды идут вдоль длинной стороны. svoi - числа с пачки человека: shag, ryad, pach. */
export function gryadka({ id, dlina, shirina, svoi }) {
  const s = { ...SEMENA[id], ...svoi }, L = Math.max(dlina, shirina) * 100, W = Math.min(dlina, shirina) * 100;
  const ryadov = lyazhet(W, s.ryad), vRyadu = lyazhet(L, s.shag), rastenij = ryadov * vRyadu;
  return { id, s, L, W, ryadov, vRyadu, rastenij, skolko: semyan(s, rastenij, dlina * shirina) };
}

/** Грядки и проходы поперёк теплицы, см. tri - три узкие вместо двух широких, если ширина позволяет. ot - где грядка начинается: дверь посередине, и если там грядка, то она на полметра дальше, иначе не войти. */
export function gryadkiTeplicy(shirina, tri) {
  const W = shirina * 100, mozhnoTri = W >= 270 && W <= 330;
  const n = W < 160 ? 1 : W > 330 ? Math.round((W + 50) / 150) : tri && mozhnoTri ? 3 : 2, prohod = n === 2 ? 60 : W > 330 ? 50 : 45;
  const doli = Array.from({ length: n }, (_, i) => (n > 2 && (i === 0 || i === n - 1) ? 0.81 : 1)), chast = (W - (n - 1) * prohod) / doli.reduce((a, x) => a + x); // у стены грядка уже: до дальнего края тянутся с одной стороны
  let y = 0;
  return { mozhnoTri, prohod: n > 1 ? prohod : 0, G: doli.map((d, i) => { const g = { y, b: d * chast, stena: n > 1 && (i === 0 || i === n - 1), ot: n > 1 && i === (n - 1) / 2 ? 50 : 0 }; y += g.b + prohod; return g; }) };
}
const ryadovNa = ({ b, stena }, bolshe) => (bolshe === 1 || b < (stena ? 90 : 80) ? 1 : 2);

/** Место делят по длине теплицы кусками по полметра: {id: кусков}. Набор или длина сменились - снова поровну. */
export function podelit(ids, dlina, bylo = {}) {
  const N = Math.max(1, Math.round(dlina * 2)), vsego = ids.reduce((a, id) => a + (bylo[id] ?? NaN), 0);
  return Object.fromEntries(ids.map((id, i) => [id, vsego === N ? bylo[id] : Math.floor(N / ids.length) + (i < N % ids.length)]));
}
/** Дать культуре на кусок больше (+1) или меньше (-1): берём у той, у кого больше всех, отдаём той, у кого меньше всех. */
export function podvinut(doli, id, kuda) {
  const drugie = Object.keys(doli).filter((x) => x !== id && (kuda < 0 || doli[x] > 1)).sort((a, b) => (doli[b] - doli[a]) * kuda);
  return drugie.length && doli[id] + kuda > 0 ? { ...doli, [id]: doli[id] + kuda, [drugie[0]]: doli[drugie[0]] - kuda } : doli;
}

/** Вся теплица: культуры стоят от двери вглубь, каждая на всех грядках своего куска длины. svoi - {id: {shag, pach}} с пачки человека. */
export function teplica({ shirina, dlina, tri, doli, svoi = {} }) {
  const { G, prohod, mozhnoTri } = gryadkiTeplicy(shirina, tri), W = shirina * 100, L = dlina * 100, kusok = L / Object.values(doli).reduce((a, x) => a + x);
  let x = 0;
  const K = Object.keys(V_TEPLICE).filter((id) => id in doli).map((id) => {
    const [shag0, gusto, bolshe] = V_TEPLICE[id], R = G.map((g) => ryadovNa(g, bolshe)), vsegoRyadov = R.reduce((a, r) => a + r);
    const s = { ...SEMENA[id], lunka: 0, shag: Math.max(shag0, vverh((vsegoRyadov * 1e4) / (gusto * W), 5)), ...svoi[id] }; // рядов много, а теплица узкая - сажаем реже, чтобы не гуще нормы
    const dl = doli[id] * kusok, kuski = G.map((g, i) => { const nach = Math.max(x, g.ot); return { x: nach, y: g.y, b: g.b, ryadov: R[i], vRyadu: Math.max(0, Math.floor((x + dl - nach) / s.shag + 1e-6)) }; });
    const rastenij = kuski.reduce((a, q) => a + q.ryadov * q.vRyadu, 0), k = { id, s, x, dl, kuski, rastenij, skolko: semyan(s, rastenij) };
    x += dl;
    return k;
  });
  return { W, L, G, prohod, mozhnoTri, K };
}

/** Из чего выбирают на грядку. */
export const NA_GRYADKU = KULTURY.filter((k) => SEMENA[k.id]);
