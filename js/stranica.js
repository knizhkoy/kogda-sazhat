// Готовые страницы (год, месяц, культура): собраны для Москвы, здесь пересчитываются под место человека
import { vyborMesta } from './mesta.js';
import * as bloki from './razmetka.js';

vyborMesta((M) => {
  for (const b of document.querySelectorAll('[data-blok]')) b.innerHTML = bloki[b.dataset.blok](M, b.dataset.arg, document.body.dataset.koren);
  for (const i of document.querySelectorAll('.imya-mesta')) i.textContent = M.imya;
});
