// Что пора делать в этом месте и файл напоминаний для календаря телефона. Без страницы: проверяется в proverki/kalendar.test.mjs
import { KULTURY, NAZVANIYA, sroki } from './sroki.js';
import { denLuny, sovet } from './luna.js';

export const SUTKI = 86400e3;
export const MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const chislo = (ms) => `${new Date(ms).getUTCDate()} ${MES[new Date(ms).getUTCMonth()]}`;

/** «30 декабря, 8, 12 января» - месяц один раз, а не при каждом числе. */
export const chisla = (D) => D.map((t, i) => (D[i + 1] && new Date(D[i + 1]).getUTCMonth() === new Date(t).getUTCMonth() ? new Date(t).getUTCDate() : chislo(t))).join(', ');

/** Работы сезона: даты - полночь по Гринвичу. Посев на рассаду может начаться в декабре прошлого года. */
export const raboty = (m, god, kultury = KULTURY) =>
  kultury.flatMap((k) => sroki(k, m).map((r) => ({ k, chto: r.chto, s: Date.UTC(god, 0, r.s), po: Date.UTC(god, 0, r.po) })));

/** pora - окно открыто сегодня, скорее закроется - выше; skoro - откроется за dney дней; proshlo - закрылось не больше недели назад: работу могла задержать погода. */
export function sejchas(m, den, dney = 30, kultury = KULTURY) {
  const g = new Date(den).getUTCFullYear();
  const R = [...raboty(m, g, kultury), ...raboty(m, g + 1, kultury)];
  return {
    pora: R.filter((r) => r.s <= den && den <= r.po).sort((a, b) => a.po - b.po),
    skoro: R.filter((r) => r.s > den && r.s <= den + dney * SUTKI).sort((a, b) => a.s - b.s),
    proshlo: R.filter((r) => r.po < den && den <= r.po + 7 * SUTKI),
  };
}

/** Ближайшие удачные по Луне дни внутри окна работы, не раньше den. */
export function udachnye(r, den, chas, skolko = 4) {
  const d = [];
  for (let t = Math.max(r.s, den); t <= r.po && d.length < skolko; t += SUTKI) {
    const x = new Date(t);
    if (sovet(denLuny(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), chas), r.k.gr === 'koren').ocenka > 0) d.push(t);
  }
  return d;
}

/** Файл .ics: по напоминанию на начало каждой работы, в 9 утра. Сам срок в телефоне по прогнозу не сдвинется, поэтому в напоминании ссылка на этот день сайта. */
export function ics(R, imyaMesta, chas, adres) {
  const enc = new TextEncoder();
  const slozhit = (s) => {
    // строка файла не длиннее 75 байт, продолжение начинается с пробела
    let r = '', n = 0;
    for (const c of s) {
      const b = enc.encode(c).length;
      if (n + b > 74) { r += '\r\n '; n = 1; }
      r += c; n += b;
    }
    return r;
  };
  const chistyy = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const data = (ms) => new Date(ms).toISOString().slice(0, 10).replaceAll('-', '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kalendar sadovoda//RU', 'CALSCALE:GREGORIAN'];
  for (const r of R) {
    const u = udachnye(r, r.s, chas);
    L.push('BEGIN:VEVENT', `UID:${r.k.id}-${r.chto}-${data(r.s)}@kalendar-sadovoda`, `DTSTAMP:${data(Date.now())}T000000Z`,
      `DTSTART;VALUE=DATE:${data(r.s)}`, `DTEND;VALUE=DATE:${data(r.s + SUTKI)}`,
      `SUMMARY:${chistyy(`${r.k.imya}: ${NAZVANIYA[r.chto]}`)}`,
      `DESCRIPTION:${chistyy(`${imyaMesta}. Срок: ${chislo(r.s)} – ${chislo(r.po)}.${u.length ? ` Удачные дни по Луне: ${chisla(u)}.` : ''} Подходит ли погода: ${adres}#${new Date(r.s).toISOString().slice(0, 10)}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${chistyy(r.k.imya)}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(slozhit).join('\r\n') + '\r\n';
}
