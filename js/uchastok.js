// «Сколько семян на грядку» и «Схема посадки в теплице». Страница собрана с обычным примером (stranicy.mjs), здесь он меняется на размеры человека
import { pamyat, vyborMesta } from './mesta.js';
import { GOD } from './razmetka.js';
import { NA_GRYADKU, SEMENA, gryadka, podelit, podvinut, teplica } from './semena.js';
import { chisl, formaGryadki, formaKultury, itogGryadki, itogTeplicy, metrov, podpisTeplicy, shemaTeplicy, spisok, spisokTekstom, svoiPolya } from './shema.js';

const $ = (id) => document.getElementById(id);
const V_TEPLICU = document.body.dataset.razdel === 'teplica', KLYUCH = V_TEPLICU ? 'semena-teplica' : 'semena';
const chislo = (s, ot, do_) => { const x = parseFloat(String(s).replace(',', '.')); return x >= ot && x <= do_ ? x : undefined; };
const NE_RAZMER = (primer) => `<p class="podpis">Впишите длину и ширину в метрах, например ${primer}.</p>`;
const znacheniya = (f) => Object.fromEntries(new FormData(f));
const vernut = (f, z = {}) => { for (const imya in z) if (f.elements[imya]) f.elements[imya].value = z[imya]; };
/** Числа с пакетика: пустое или нелепое поле - берём обычное. */
const svoi = (z = {}) => Object.fromEntries([['shag', 1, 500], ['ryad', 1, 500], ['pach', 0.01, 1e5]].map(([p, ot, do_]) => [p, chislo(z[p], ot, do_)]).filter(([, x]) => x));

let M, P = []; // P - что купить

function ogorod() {
  const list = $('gryadki'), bylo = (pamyat.get(KLYUCH) ?? []).filter((z) => SEMENA[z.kultura]), cel = location.hash.slice(1);
  const dobavit = (z) => { list.insertAdjacentHTML('beforeend', formaGryadki(z.kultura)); vernut(list.lastElementChild, z); };
  const zvali = SEMENA[cel] && !bylo.some((z) => z.kultura === cel); // со страницы культуры приходят по ссылке semena/#morkov
  if (bylo.length || zvali) list.replaceChildren();
  bylo.forEach(dobavit);
  if (zvali) dobavit({ kultura: cel });

  list.oninput = ({ target: t }) => {
    if (t.name === 'kultura') t.form.querySelector('.svoi .polya').innerHTML = svoiPolya({ s: SEMENA[t.value] }); // числа с прошлого пакетика к новой культуре не годятся
    poschitat();
  };
  list.onclick = ({ target: t }) => { if (t.closest('.zakryt')) { t.form.remove(); poschitat(); $('esche').focus({ preventScroll: true }); } };
  $('esche').onclick = () => {
    const F = [...list.children].map(znacheniya), { dlina, shirina } = F.at(-1);
    dobavit({ dlina, shirina, kultura: NA_GRYADKU.find((k) => !F.some((z) => z.kultura === k.id))?.id ?? 'tomat' });
    poschitat();
    list.lastElementChild.elements.kultura.focus();
  };

  return () => {
    const F = [...list.children].map((f, i) => {
      const z = znacheniya(f), dlina = chislo(z.dlina, 0.1, 100), shirina = chislo(z.shirina, 0.1, 100), g = dlina && shirina && gryadka({ id: z.kultura, dlina, shirina, svoi: svoi(z) });
      f.querySelector('h2').textContent = `Грядка ${i + 1}`;
      f.querySelector('.itog').innerHTML = g ? itogGryadki(M, g) : NE_RAZMER('5 и 1,2');
      return [z, g];
    });
    pamyat.set(KLYUCH, F.map(([z]) => z));
    return F.map(([, g]) => g).filter(Boolean);
  };
}

function teplitsa() {
  const f = $('teplica'), karty = $('karty'), bylo = pamyat.get(KLYUCH);
  let doli = bylo?.doli ?? {};
  const svoe = bylo?.svoe ?? {}; // {tomat: {shag, pach}} - как вписано
  if (bylo) { vernut(f, bylo); for (const c of f.elements.kultura) c.checked = c.value in doli; }

  f.oninput = ({ target: t }) => {
    if (t.name === 'kultura' && !f.querySelector('[name=kultura]:checked')) t.checked = true; // пустой теплица не бывает
    poschitat();
  };
  f.onclick = ({ target: t }) => { if (t.dataset.razmer) { const [shirina, dlina] = t.dataset.razmer.split(' '); vernut(f, { shirina, dlina }); poschitat(); } };
  karty.oninput = ({ target: t }) => { svoe[t.form.dataset.id] = znacheniya(t.form); poschitat(); };
  karty.onclick = ({ target: t }) => { if (t.dataset.kuda) { doli = podvinut(doli, t.form.dataset.id, +t.dataset.kuda); poschitat(); } };

  return () => {
    const d = new FormData(f), z = { shirina: d.get('shirina'), dlina: d.get('dlina'), tri: d.get('tri') }, shirina = chislo(z.shirina, 1, 10), dlina = chislo(z.dlina, 1, 50), ids = d.getAll('kultura');
    if (!shirina || !dlina) { $('shema').innerHTML = NE_RAZMER('3 и 6'); return []; }
    doli = podelit(ids, dlina, doli);
    const T = teplica({ shirina, dlina, tri: z.tri === '3', doli, svoi: Object.fromEntries(ids.map((id) => [id, svoi(svoe[id])])) });
    $('shema').innerHTML = `${shemaTeplicy(T)}<figcaption>${podpisTeplicy(T)}</figcaption>`;
    $('gryadok').hidden = !T.mozhnoTri;
    if ([...karty.children].map((x) => x.dataset.id).join() !== T.K.map((k) => k.id).join()) {
      karty.innerHTML = T.K.map((k) => formaKultury(k)).join('');
      for (const x of karty.children) vernut(x, svoe[x.dataset.id]);
    }
    T.K.forEach((k, i) => {
      const x = karty.children[i];
      x.querySelector('.itog').innerHTML = itogTeplicy(M, k);
      x.querySelector('.listalka b').textContent = metrov(k);
      x.elements.shag.placeholder = chisl(k.s.shag); // в узкой теплице обычный шаг другой
    });
    pamyat.set(KLYUCH, { ...z, doli, svoe });
    return T.K;
  };
}

const schet = V_TEPLICU ? teplitsa() : ogorod();
function poschitat() {
  if (!M) return;
  P = schet();
  $('spisok').innerHTML = P.length ? spisok(M, P, V_TEPLICU) : '';
  $('otpravit').disabled = !P.length;
  $('otvet').textContent = '';
}
$('raschet').onsubmit = (e) => e.preventDefault();

const SAMI = navigator.share && matchMedia('(pointer: coarse)').matches; // на телефоне есть своё окно «Поделиться», на компьютере проще скопировать
if (SAMI) $('otpravit').textContent = 'Отправить список';
$('otpravit').onclick = async ({ target: { dataset: { adres } } }) => {
  const text = `Семена на ${GOD} год, ${M.imya}\n${spisokTekstom(M, P, V_TEPLICU)}\n${adres}`;
  try {
    if (SAMI) return await navigator.share({ text });
    await navigator.clipboard.writeText(text);
    $('otvet').textContent = 'Скопировано. Вставьте список в заметки или в сообщение.';
  } catch (e) { if (e.name !== 'AbortError') $('otvet').textContent = 'Не получилось. Сделайте снимок экрана.'; }
};

vyborMesta((novoe) => {
  M = novoe;
  for (const i of document.querySelectorAll('.imya-mesta')) i.textContent = M.imya;
  poschitat();
});
