// Ejecutar: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { calcular } = require('./calculo.js');

// Mismo caso que el ejemplo resuelto de index.html.
const ejemplo = { regimen: 'general', ingreso: '2026-03-01', cese: '2027-01-31', sueldo: 1800 };
const montos = (d) => {
  const r = calcular(d);
  return [r.cts, r.gratificacion, r.bonificacion, r.vacaciones, r.total];
};

test('ejemplo en los tres regímenes', () => {
  assert.deepEqual(montos(ejemplo), [525, 300, 27, 1650, 2502]);
  assert.deepEqual(montos({ ...ejemplo, regimen: 'pequena' }), [243.75, 150, 13.5, 825, 1232.25]);
  assert.deepEqual(montos({ ...ejemplo, regimen: 'micro' }), [0, 0, 0, 825, 825]);
});

test('cese el 31 de diciembre: no duplica la gratificación de Navidad', () => {
  const d = { ...ejemplo, ingreso: '2026-01-01', cese: '2026-12-31' };
  // CTS: (1800 + 1800/6) / 12 × 2. Vacaciones: año exacto, remuneración íntegra.
  assert.deepEqual(montos(d), [350, 0, 0, 1800, 2150]);
  assert.deepEqual(montos({ ...d, navidadImpaga: true }), [350, 1800, 162, 1800, 4112]);
});

test('menos de un mes de servicios no genera beneficios truncos', () => {
  assert.equal(calcular({ ...ejemplo, ingreso: '2027-01-10' }).total, 0);
});

test('la gratificación ignora meses incompletos; CTS y vacaciones cuentan días', () => {
  const r = calcular({ ...ejemplo, ingreso: '2026-08-10', cese: '2026-10-20' });
  assert.equal(r.mesesGrati, 1); // solo septiembre
  assert.deepEqual(r.tCts, { meses: 2, dias: 11 });
  assert.equal(r.recibida, 0);
});

test('la gratificación de julio entra en la CTS de mayo a octubre', () => {
  const d = { ...ejemplo, ingreso: '2025-01-01' };
  assert.equal(calcular({ ...d, cese: '2026-08-31' }).recibida, 1800);
  assert.equal(calcular({ ...d, cese: '2026-06-30' }).recibida, 0);
});

test('asignación familiar según la RMV vigente al cese', () => {
  const d = { ...ejemplo, asignacionFamiliar: true };
  assert.equal(calcular({ ...d, cese: '2026-09-30' }).asignacion, 113);
  assert.equal(calcular(d).asignacion, 123);
});

test('EPS, monto recibido y vacaciones pendientes', () => {
  const r = calcular({ ...ejemplo, eps: true, gratificacionRecibida: '1200', diasPendientes: 15 });
  assert.equal(r.bonificacion, 20.25);
  assert.equal(r.cts, 500);
  assert.equal(r.pendientes, 900);
});

test('fin de mes y año bisiesto', () => {
  const r = calcular({ ...ejemplo, ingreso: '2027-01-31', cese: '2027-02-27' });
  assert.deepEqual(r.servicio, { meses: 1, dias: 0 });
  assert.equal(calcular({ ...ejemplo, ingreso: '2028-02-01', cese: '2028-02-29' }).mesesGrati, 1);
});

test('rechaza datos inválidos', () => {
  for (const mal of [{ cese: '2026-02-01' }, { cese: '' }, { cese: '2027-02-30' }, { sueldo: 0 },
    { sueldo: -5 }, { sueldo: 'abc' }, { regimen: 'x' }, { ingreso: '2020-01-01', cese: '2024-12-31' }]) {
    assert.throws(() => calcular({ ...ejemplo, ...mal }), Error, JSON.stringify(mal));
  }
});
