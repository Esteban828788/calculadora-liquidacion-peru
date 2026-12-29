import test from 'node:test';
import assert from 'node:assert/strict';
import { renovar } from '../actualizar-tasas.mjs';

const guardadas = { _nota: 'x', actualizado: '2026-01-02', tasas: { USD: 1, PEN: 3.5 } };
const api = (cambios) => ({ result: 'success', time_last_update_unix: Date.UTC(2026, 0, 3) / 1000, rates: { USD: 1, PEN: 3.6, XXX: 9 }, ...cambios });

test('renueva tasas y fecha, solo con las monedas del sitio', () => {
  assert.deepEqual(renovar(guardadas, api()), { _nota: 'x', actualizado: '2026-01-03', tasas: { USD: 1, PEN: 3.6 } });
});
test('rechaza respuestas incompletas, antiguas o sospechosas', () => {
  for (const mal of [{ result: 'error' }, { rates: { USD: 1 } }, { rates: { USD: 1, PEN: 0 } }, { rates: { USD: 1, PEN: '3.6' } }, { rates: { USD: 1, PEN: 35 } },
    { rates: undefined }, { time_last_update_unix: undefined }, { time_last_update_unix: Date.UTC(2026, 0, 1) / 1000 }]) {
    assert.throws(() => renovar(guardadas, api(mal)), Error, JSON.stringify(mal));
  }
});
