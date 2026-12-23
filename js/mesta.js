// Место человека: кнопка в шапке и окно выбора. Общее для календаря и готовых страниц.
import { mesto } from './sroki.js';

const KOREN = new URL('..', import.meta.url);
export const pamyat = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* частное окно: просто не запомним */ } },
};
export const el = (tag, svoystva = {}, ...deti) => {
  const e = Object.assign(document.createElement(tag), svoystva);
  e.append(...deti.filter((d) => d != null));
  return e;
};
const $ = (id) => document.getElementById(id);
const OKNO = `<dialog id="vybor-mesta" aria-labelledby="z-mesto">
  <form method="dialog">
    <div class="ryad"><h2 id="z-mesto">Где ваш сад</h2><button class="zakryt" value="" aria-label="Закрыть">×</button></div>
    <button class="glavnaya" id="opredelit" type="button">Определить по телефону</button>
    <label for="poisk">Или напишите город, посёлок, станицу</label>
    <input id="poisk" type="search" autocomplete="off" placeholder="Например, Суздаль" enterkeyhint="search">
    <p id="mesto-otvet" role="status"></p>
    <ul id="najdeno"></ul>
  </form>
</dialog>`;

let baza;
const vsyaBaza = async () => (baza ??= await (await fetch(new URL('dannye/mesta.json', KOREN))).json());
const prosto = (s) => s.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
/** Ближайшее место из списка; у двух соседей с одними координатами выручает имя. */
function blizhajshee({ mesta }, shirota, dolgota, imya) {
  const k = Math.cos((shirota * Math.PI) / 180), d = (s) => (s[2] - shirota) ** 2 + ((s[3] - dolgota) * k) ** 2 - (s[0] === imya ? 1e-9 : 0);
  return mesta.reduce((x, y) => (d(y) < d(x) ? y : x));
}

/** novoe(M) зовётся сразу - с запомненным местом или с Москвой - и после каждого выбора. */
export function vyborMesta(novoe) {
  document.body.insertAdjacentHTML('beforeend', OKNO);
  const vzyat = (pole, s) => { const M = mesto(pole, s); $('gde-imya').textContent = M.imya; novoe(M); };
  const { dannye } = document.documentElement.dataset; // метка сроков, её ставит stranicy.mjs
  const zapomnit = (s) => { pamyat.set('mesto', { pole: baza.pole, s, dannye }); vzyat(baza.pole, s); };
  const vybrat = (s) => { $('vybor-mesta').close(); zapomnit(s); };
  const pokazat = (R) => $('najdeno').replaceChildren(...R.map((s) => el('li', {}, el('button', { type: 'button', onclick: () => vybrat(s) }, s[0], el('small', { textContent: s[1] || 'город' })))));

  $('gde').onclick = () => { $('vybor-mesta').showModal(); $('mesto-otvet').textContent = ''; vsyaBaza().catch(() => { $('mesto-otvet').textContent = 'Список городов не загрузился: проверьте интернет.'; }); };
  for (const b of document.querySelectorAll('.smenit')) b.onclick = $('gde').onclick;
  $('poisk').oninput = async () => {
    const q = prosto($('poisk').value);
    if (q.length < 2) return pokazat([]);
    const { mesta } = await vsyaBaza();
    if (q !== prosto($('poisk').value)) return;
    const R = mesta.filter((s) => prosto(s[0]).startsWith(q)).slice(0, 8);
    pokazat(R);
    $('mesto-otvet').textContent = R.length ? '' : 'Такого места в списке нет. Напишите ближайший город.';
  };
  $('poisk').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('najdeno').querySelector('button')?.click(); } };
  $('opredelit').onclick = () => {
    $('mesto-otvet').textContent = 'Определяю…';
    navigator.geolocation.getCurrentPosition(async ({ coords: { latitude, longitude } }) => vybrat(blizhajshee(await vsyaBaza(), latitude, longitude)), () => { $('mesto-otvet').textContent = 'Телефон не сказал, где вы. Напишите город ниже.'; }, { timeout: 15000, maximumAge: 3600e3 });
  };

  const est = pamyat.get('mesto');
  if (est) {
    vzyat(est.pole, est.s);
    // место запомнено вместе со сроками, а их с тех пор пересчитали: берём то же место из нового списка. Нет интернета - в другой раз
    if (est.dannye !== dannye) vsyaBaza().then((b) => { if (pamyat.get('mesto')?.dannye !== dannye) zapomnit(blizhajshee(b, est.s[2], est.s[3], est.s[0])); }, () => {});
  } else fetch(new URL('dannye/moskva.json', KOREN)).then((o) => o.json()).then(({ pole, mesta: [s] }) => vzyat(pole, s));
  navigator.serviceWorker?.register(new URL('sw.js', KOREN)).catch(() => {}); // частное окно не даёт - просто не будет работы без интернета
}
