// Прогноз на 9-10 дней: Норвежский метеоинститут (api.met.no, CC BY 4.0, можно и для платных сайтов, ключ не нужен).
import { pamyat } from './mesta.js';

const KLYUCH = 'pogoda';

/** Минимум и максимум по дням места. chas - сдвиг от Гринвича. */
export function poDnyam(json, chas) {
  const d = {};
  for (const t of json.properties.timeseries) {
    const ms = Date.parse(t.time) + chas * 3600e3;
    const zapis = (kogda, v) => {
      if (v == null) return;
      const k = new Date(kogda).toISOString().slice(0, 10);
      d[k] ??= { min: v, max: v };
      d[k].min = Math.min(d[k].min, v);
      d[k].max = Math.max(d[k].max, v);
    };
    zapis(ms, t.data.instant.details.air_temperature);
    const sh = t.data.next_6_hours?.details;
    zapis(ms + 3 * 3600e3, sh?.air_temperature_min); // шестичасовой отрезок относим к дню, где его середина
    zapis(ms + 3 * 3600e3, sh?.air_temperature_max);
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
    return est?.gde === gde ? est.dni : null; // нет сети - показываем прошлый прогноз этого же места
  }
}
