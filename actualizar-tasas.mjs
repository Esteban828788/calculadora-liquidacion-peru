// Renueva data/tasas.json. Lo ejecuta GitHub cada día; a mano: node actualizar-tasas.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const ARCHIVO = 'data/tasas.json';

// Devuelve las tasas nuevas o lanza un error: nunca se publica un dato incompleto o dudoso.
export function renovar(guardadas, respuesta) {
  if (respuesta.result !== 'success') throw new Error('La API no devolvió tasas');
  const actualizado = new Date(respuesta.time_last_update_unix * 1000).toISOString().slice(0, 10);
  if (actualizado < guardadas.actualizado) throw new Error(`La API devolvió tasas antiguas (${actualizado})`);
  const tasas = {};
  for (const [moneda, antes] of Object.entries(guardadas.tasas)) {
    const ahora = respuesta.rates?.[moneda];
    if (!Number.isFinite(ahora) || ahora <= 0) throw new Error(`Tasa inválida: ${moneda} = ${ahora}`);
    // Un salto así suele ser un error de la API. Si es real, edita data/tasas.json a mano.
    if (ahora > antes * 1.5 || ahora < antes / 1.5) throw new Error(`Cambio sospechoso: ${moneda} pasó de ${antes} a ${ahora}`);
    tasas[moneda] = ahora;
  }
  return { ...guardadas, actualizado, tasas };
}

if (process.argv[1] === import.meta.filename) {
  const guardadas = JSON.parse(readFileSync(ARCHIVO, 'utf8'));
  const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`La API respondió ${r.status}`);
  const nuevas = renovar(guardadas, await r.json());
  writeFileSync(ARCHIVO, JSON.stringify(nuevas, null, 1) + '\n');
  console.log(`Tasas del ${nuevas.actualizado}: 1 USD = ${nuevas.tasas.PEN} PEN`);
}
