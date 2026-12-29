// Resultados esperados calculados a mano, con datos fijos para que editar data/ no rompa las pruebas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

await import('../src/js/comun.js');
const C = globalThis.Calc;
C.datos.monedas = JSON.parse(readFileSync('data/monedas.json', 'utf8'));
C.datos.tasas = { actualizado: '2026-01-01', tasas: { USD: 1, PEN: 3.5, EUR: 0.8 } };
C.datos.laboral = { uit: 5500, uitAnio: 2026, rmv: 1230, igv: 18, onp: 13, afpAporte: 10, afpPrima: 1.37, afpTopePrima: 12732.70, afpPeriodo: '-', afpComision: { Integra: 1.55 } };
for (const f of ['monedas', 'salud', 'inversiones', 'laboral', 'porcentajes']) await import(`../src/js/${f}.js`);
const cerca = (real, esperado, margen = 0.005) => assert.ok(Math.abs(real - esperado) <= margen, `${real} ≠ ${esperado}`);
const v = (id, datos) => C.ejecutar(id, datos).valor;

test('monedas', () => {
  cerca(v('moneda', { monto: 100, de: 'USD', a: 'PEN' }), 350);
  cerca(v('moneda', { monto: 35, de: 'PEN', a: 'USD' }), 10);
  cerca(v('moneda', { monto: 8, de: 'EUR', a: 'PEN' }), 35);
});
test('salud', () => {
  cerca(v('imc', { peso: 70, altura: 175 }), 22.857);
  const [min, max] = v('peso-ideal', { altura: 160 });
  cerca(min, 47.36); cerca(max, 64);
  const c = C.ejecutar('calorias', { sexo: 'mujer', edad: 30, peso: 60, altura: 165, actividad: '1.375' });
  cerca(c.tmb, 1320.25); cerca(c.valor, 1815.34);
  cerca(C.salud.devine(177.8, 'hombre'), 73);
  assert.deepEqual([24.9, 25, 29.99, 30, 40, 18.4].map(C.salud.clase), ['Peso normal', 'Sobrepeso', 'Sobrepeso', 'Obesidad grado I', 'Obesidad grado III', 'Bajo peso']);
  cerca(v('agua', { peso: 60 })[0], 1.8);
});
test('inversiones', () => {
  cerca(v('interes-compuesto', { capital: 1000, tasa: 10, anios: 2 }), 1210);
  cerca(v('interes-compuesto', { capital: 1000, tasa: 0, anios: 1, aporte: 100 }), 2200);
  cerca(v('plazo-fijo', { capital: 10000, tasa: 5, dias: 360 }), 500);
  cerca(v('plazo-fijo', { capital: 10000, tasa: 5, dias: 180 }), 246.95);
  cerca(v('meta-ahorro', { meta: 12000, meses: 12 }), 1000);
  assert.deepEqual(v('regla-50-30-20', { ingreso: 3000 }), [1500, 900, 600]);
  cerca(v('inflacion', { monto: 1000, tasa: 3, anios: 2 }), 1060.9);
});
test('laboral y tributario', () => {
  cerca(v('cts', { sueldo: 1800 }), 1050);
  cerca(v('cts', { sueldo: 1800, regimen: 'pequena' }), 487.5);
  cerca(v('gratificacion', { sueldo: 1500 }), 1635);
  cerca(v('gratificacion', { sueldo: 1500, regimen: 'pequena' }), 817.5);
  cerca(v('gratificacion', { sueldo: 2000, seguro: 'eps' }), 2135);
  cerca(v('vacaciones', { sueldo: 1800, meses: 11 }), 1650);
  cerca(v('vacaciones', { sueldo: 1800, regimen: 'mype' }), 900);
  // 5,000 × 14.18 − 38,500 = 32,400 → 27,500 × 8% + 4,900 × 14%
  cerca(v('quinta', { sueldo: 5000 }), 2886);
  assert.equal(v('quinta', { sueldo: 2000 }), 0);
  // Tramos completos: 8%, 14%, 17%, 20% y 1,000 al 30%.
  cerca(C.impuesto(45 * 5500 + 1000, 5500).total, 2200 + 11550 + 14025 + 11000 + 300);
  cerca(v('igv', { monto: 100 }), 118);
  cerca(v('igv', { monto: 118, modo: 'incluido' }), 100);
  cerca(v('onp-afp', { sueldo: 1500 }).onp, 195);
  cerca(v('onp-afp', { sueldo: 1500 }).afp, 193.8);
  cerca(v('onp-afp', { sueldo: 20000 }).afp, 2000 + 174.44 + 310);
});
test('CTS, gratificación y vacaciones coinciden con la calculadora de liquidación', () => {
  const { calcular } = createRequire(import.meta.url)('../src/liquidacion/calculo.js');
  for (const regimen of ['general', 'pequena']) for (const sueldo of [1230, 1800, 4567.89]) {
    const r = calcular({ regimen, ingreso: '2026-03-01', cese: '2027-01-31', sueldo });
    cerca(v('cts', { sueldo, regimen, meses: 3 }), r.cts);
    cerca(v('gratificacion', { sueldo, regimen, meses: 1 }), r.gratificacion + r.bonificacion);
    cerca(v('vacaciones', { sueldo, regimen: regimen === 'general' ? 'general' : 'mype', meses: 11 }), r.vacaciones);
  }
});
test('porcentajes y utilidades', () => {
  cerca(v('porcentaje', { porcentaje: 15, cantidad: 1000 }), 150);
  cerca(v('descuento', { precio: 250, porcentaje: 20 }), 200);
  cerca(v('aumento', { sueldo: 2000, porcentaje: 10 }), 2200);
  cerca(v('regla-de-tres', { a: 2, b: 10, c: 5 }), 25);
  cerca(v('prestamo', { monto: 12000, meses: 12, tasa: 0 }), 1000);
  cerca(v('prestamo', { monto: 1000, meses: 12, tasa: (1.02 ** 12 - 1) * 100 }), 94.56);
});
test('rechaza datos inválidos', () => {
  for (const [id, mal] of [['imc', { peso: '' }], ['imc', { altura: 0 }], ['moneda', { monto: -1 }], ['moneda', { de: '<b>' }], ['calorias', { edad: 17 }],
    ['cts', { meses: 6, dias: 5 }], ['vacaciones', { meses: 12, dias: 1 }], ['prestamo', { meses: 2.5 }], ['regla-de-tres', { a: 0 }]]) {
    assert.throws(() => C.ejecutar(id, mal), Error, `${id} ${JSON.stringify(mal)}`);
  }
});
