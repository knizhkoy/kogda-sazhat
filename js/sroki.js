// Сроки посева и высадки для места: от заморозков и тепла в этом городе, а не «по средней полосе».
// Опоры - дни года из mesta.json: v2_75 и v2_90 - когда у земли кончаются заморозки (в 3 годах из 4 и в 9 из 10),
// v0_50 - средний последний заморозок в воздухе, tv5..tv15 - переход среднесуточной температуры весной, to10..to0 - осенью.
// Проверка по 236 рекомендациям для пяти регионов: proverki/sroki.test.mjs

/** Когда высаживать в открытый грунт, по стойкости к холоду. */
const V_GRUNT = {
  holod: (m) => Math.max(m.tv8 + 8, m.v0_50 - 5), // капуста, лук: терпят лёгкий мороз
  polu: (m) => Math.max(m.v2_50, m.tv10 || m.v2_50), // астры, львиный зев: выдержат около нуля
  teplo: (m) => Math.max(m.v2_90, m.tv15 - 3), // томаты, петуния, бархатцы
  zhara: (m) => Math.max(m.v2_90 + 4, m.tv15 + 2), // перец, огурцы, бегония
};
export const V_TEPLICU = { teplo: (m) => (m.tv10 || m.tv8 + 12) + 3, zhara: (m) => (m.tv10 || m.tv8 + 12) + 6 };
const yug = (m) => m.iyul >= 23; // жаркое лето: поздняя капуста сажается под осень

// rass - возраст рассады в днях [от, до]; st - стойкость; tepl - растят и в теплице; rano - сеют прямо в теплицу раньше, чем в грядку; posev - прямой посев в грунт; osen - посадка осенью; svet - семена не засыпают
// t - средняя за сутки: пока холоднее, в грунт рано (у посадки осенью - пока теплее), по ней сверяемся с прогнозом: pogoda.js. Огурцам, кабачкам и тыкве нужна почва 15, но в мае она теплее воздуха
const K = (id, imya, vid, gr, x) => ({ id, imya, vid, gr, ...x });
export const KULTURY = [
  K('tomat', 'Томаты', 'овощи', 'plod', { rass: [55, 70], st: 'teplo', tepl: true }),
  K('perec', 'Перец сладкий', 'овощи', 'plod', { rass: [70, 90], st: 'zhara', tepl: true }),
  K('baklazhan', 'Баклажаны', 'овощи', 'plod', { rass: [72, 92], st: 'zhara', tepl: true }),
  K('ogurec', 'Огурцы', 'овощи', 'plod', { t: 13, rass: [22, 30], st: 'zhara', tepl: true, posev: (m) => [V_GRUNT.teplo(m), V_GRUNT.teplo(m) + 16] }),
  K('kabachok', 'Кабачки', 'овощи', 'plod', { t: 13, rass: [20, 28], st: 'teplo', posev: (m) => [V_GRUNT.teplo(m) - 3, V_GRUNT.teplo(m) + 14] }),
  K('tykva', 'Тыква', 'овощи', 'plod', { t: 13, rass: [20, 30], st: 'teplo', posev: (m) => [V_GRUNT.teplo(m) - 3, V_GRUNT.teplo(m) + 10] }),
  K('arbuz', 'Арбузы', 'овощи', 'plod', { rass: [28, 38], st: 'zhara', tepl: true }),
  K('dynya', 'Дыни', 'овощи', 'plod', { rass: [28, 38], st: 'zhara', tepl: true }),
  K('kapusta-rannyaya', 'Капуста ранняя', 'овощи', 'list', { rass: [40, 55], st: 'holod' }),
  K('kapusta-pozdnyaya', 'Капуста поздняя', 'овощи', 'list', { rass: [38, 48], st: 'holod', vys: (m) => (yug(m) ? [166, 186] : [m.tv8 + 22, m.tv8 + 38]) }),
  K('cvetnaya-kapusta', 'Цветная капуста', 'овощи', 'list', { rass: [38, 50], st: 'holod', vys: (m) => [V_GRUNT.holod(m) + 2, V_GRUNT.holod(m) + 18] }),
  K('brokkoli', 'Брокколи', 'овощи', 'list', { rass: [35, 45], st: 'holod', vys: (m) => [V_GRUNT.holod(m) + 2, V_GRUNT.holod(m) + 18] }),
  K('luk-iz-semyan', 'Лук из семян', 'овощи', 'koren', { rass: [60, 75], st: 'holod' }),
  K('luk-sevok', 'Лук-севок', 'овощи', 'koren', { t: 5, posadka: (m) => [m.tv8 - 3, m.tv8 + 15] }),
  K('luk-porey', 'Лук-порей', 'овощи', 'list', { rass: [60, 80], st: 'holod' }),
  K('chesnok-ozimyy', 'Чеснок озимый', 'овощи', 'koren', { t: 12, osen: (m) => [m.to10 - 8, m.to8 + 9] }),
  K('morkov', 'Морковь', 'овощи', 'koren', { t: 5, posev: (m) => [m.tv5 + 8, m.tv5 + 35] }),
  K('svekla', 'Свёкла', 'овощи', 'koren', { t: 5, posev: (m) => [m.tv8 + 5, m.tv8 + 30] }),
  K('kartofel', 'Картофель', 'овощи', 'koren', { t: 7, posadka: (m) => [m.tv8 + 5, m.tv8 + 30] }),
  K('redis', 'Редис', 'овощи', 'koren', { t: 5, rano: true, posev: (m) => [m.tv5, m.tv5 + 30] }),
  K('goroh', 'Горох', 'овощи', 'plod', { t: 5, posev: (m) => [m.tv5 + 5, m.tv5 + 33] }),
  K('fasol', 'Фасоль', 'овощи', 'plod', { t: 13, posev: (m) => [V_GRUNT.teplo(m) - 5, V_GRUNT.teplo(m) + 14] }),
  K('kukuruza', 'Кукуруза', 'овощи', 'plod', { t: 10, posev: (m) => [Math.max(m.v2_75, m.tv12), Math.max(m.v2_75, m.tv12) + 16] }),
  K('ukrop', 'Укроп', 'зелень', 'list', { t: 5, rano: true, posev: (m) => [m.tv5, m.tv5 + 70] }),
  K('petrushka', 'Петрушка', 'зелень', 'list', { t: 5, posev: (m) => [m.tv5, m.tv5 + 40] }),
  K('salat', 'Салат', 'зелень', 'list', { t: 3, rano: true, posev: (m) => [m.tv5 + 5, m.tv5 + 65] }),
  K('bazilik', 'Базилик', 'зелень', 'list', { rass: [40, 50], st: 'zhara' }),
  K('selderey', 'Сельдерей корневой', 'овощи', 'koren', { rass: [70, 85], st: 'polu' }),
  K('klubnika', 'Клубника из семян', 'ягоды', 'plod', { rass: [85, 115], st: 'polu', svet: true }),
  K('petuniya', 'Петуния', 'цветы', 'cvet', { rass: [75, 95], st: 'teplo', svet: true }),
  K('kalibrahoa', 'Калибрахоа', 'цветы', 'cvet', { rass: [80, 100], st: 'teplo', svet: true }),
  K('eustoma', 'Эустома', 'цветы', 'cvet', { rass: [95, 130], st: 'teplo', svet: true }),
  K('begoniya', 'Бегония', 'цветы', 'cvet', { rass: [95, 120], st: 'zhara', svet: true }),
  K('lobeliya', 'Лобелия', 'цветы', 'cvet', { rass: [75, 95], st: 'polu', svet: true }),
  K('dihondra', 'Дихондра', 'цветы', 'cvet', { rass: [80, 100], st: 'teplo' }),
  K('barhatcy', 'Бархатцы', 'цветы', 'cvet', { rass: [50, 72], st: 'teplo' }),
  K('koleus', 'Колеус', 'цветы', 'cvet', { rass: [65, 85], st: 'zhara', svet: true }),
  K('katarantus', 'Катарантус', 'цветы', 'cvet', { rass: [90, 110], st: 'zhara' }),
  K('lavanda', 'Лаванда', 'цветы', 'cvet', { rass: [65, 95], st: 'polu' }),
  K('viola', 'Виола', 'цветы', 'cvet', { rass: [75, 95], st: 'holod' }),
  K('astra', 'Астры', 'цветы', 'cvet', { rass: [45, 60], st: 'polu' }),
  K('balzamin', 'Бальзамин', 'цветы', 'cvet', { rass: [70, 85], st: 'zhara', svet: true }),
  K('verbena', 'Вербена', 'цветы', 'cvet', { rass: [70, 85], st: 'teplo' }),
  K('gvozdika', 'Гвоздика Шабо', 'цветы', 'cvet', { rass: [100, 130], st: 'polu' }),
  K('pelargoniya', 'Герань из семян', 'цветы', 'cvet', { rass: [90, 115], st: 'teplo' }),
  K('gacaniya', 'Гацания', 'цветы', 'cvet', { rass: [65, 85], st: 'teplo' }),
  K('alissum', 'Алиссум', 'цветы', 'cvet', { rass: [40, 55], st: 'polu', svet: true }),
  K('cinniya', 'Цинния', 'цветы', 'cvet', { rass: [28, 42], st: 'teplo' }),
  K('lvinyy-zev', 'Львиный зев', 'цветы', 'cvet', { rass: [65, 85], st: 'polu', svet: true }),
  K('ageratum', 'Агератум', 'цветы', 'cvet', { rass: [60, 75], st: 'teplo', svet: true }),
  K('salviya', 'Сальвия', 'цветы', 'cvet', { rass: [65, 80], st: 'teplo' }),
  K('tyulpany', 'Тюльпаны', 'цветы', 'koren', { t: 13, osen: (m) => [m.to10 - 18, m.to8 + 3] }),
];

/** Заботы о самой теплице, без культуры: стоят в её списке рядом с посевами. */
export const TEPLICA = { id: 'teplica', imya: 'Теплица', dela: (m) => [
  ['sneg', Math.min(m.to0, 345) - 365, m.tv5 - 10, 'После большого снегопада счистите снег снаружи мягкой щёткой. Мокрый снег тяжелее, под ним тонкий каркас и складывается.'],
  ['gotovit', m.tv5 - 35, m.tv5 - 10, 'Закройте двери, чтобы земля прогрелась. За зиму она высохла: пролейте водой или набросайте снега. Не мыли осенью — вымойте сейчас.'],
  ['myt', m.to10, m.to5 + 10, 'Уберите ботву с корнями, вымойте стены с мылом, каркас обработайте от болезней: на старой ботве зимуют фитофтора и клещ.'],
] };

/** Все работы с культурой в этом месте: [{chto, s, po}] - дни года; посев на рассаду может начаться в прошлом году (день меньше 1). */
export function sroki(k, m) {
  if (k.vid === 'цветы' && !m.tv15) m = { ...m, tv15: m.v2_90 }; // петунии хватает лета без заморозков, томату нужно ещё и тепло
  const r = [];
  const rabota = (chto, [s, po], tekst) => Number.isFinite(s + po) && r.push({ chto, s: Math.round(s), po: Math.round(po), ...(tekst && { tekst }) });
  for (const [chto, s, po, tekst] of k.dela?.(m) ?? []) rabota(chto, [s, po], tekst);
  if (k.rass) {
    const [ot, do_] = k.rass;
    const v = k.vys ? k.vys(m) : [V_GRUNT[k.st](m), V_GRUNT[k.st](m) + 14];
    if (k.tepl) {
      const t = V_TEPLICU[k.st](m);
      rabota('rassada_teplica', [t - do_, t - ot + 5]);
      rabota('teplica', [t, t + 14]);
    }
    rabota('rassada', [Math.max(v[0] - do_, -30), v[0] - ot + 5]); // не раньше 1 декабря: в ноябре на рассаду не сеют даже в Сочи
    rabota('vysadka', v);
  }
  if (k.posev) rabota('posev', k.posev(m));
  if (k.posadka) rabota('posadka', k.posadka(m));
  if (k.osen) rabota('osen', k.osen(m));
  if (k.rano) rabota('posev_teplica', [m.tv5 - 18, m.tv5 + 8]);
  return r;
}

export const NAZVANIYA = {
  rassada: 'посев на рассаду', vysadka: 'высадка в грунт', posev: 'посев в грунт', posadka: 'посадка в грунт', osen: 'посадка под зиму',
  rassada_teplica: 'посев на рассаду для теплицы', teplica: 'высадка в теплицу', posev_teplica: 'посев в теплицу', sneg: 'счищать снег', gotovit: 'приготовить к посадке', myt: 'помыть после урожая',
  cvetenie: 'цветение', pokoj: 'отдых', zapusk: 'готовить к цветению', peresadka: 'пересадка', obrezka: 'обрезка', podkormka: 'подкормка', cherenki: 'размножение',
};
/** Чему место в части «Теплица», остальное - «Огород». */
export const TEPLICHNYE = new Set(['rassada_teplica', 'teplica', 'posev_teplica', 'sneg', 'gotovit', 'myt']);

/** Строка из mesta.json -> объект с именами полей. Ноль в датах тепла - столько тепла здесь не бывает: NaN, и работа выпадает. */
export function mesto(pole, stroka) {
  const m = Object.fromEntries(pole.map((p, i) => [p, /^t[vo]\d/.test(p) && !stroka[i] ? NaN : stroka[i]]));
  m.tv5 = Math.max(m.tv5, 32); // в Сочи теплее +5 круглый год, но раньше февраля не сеют
  return m;
}
