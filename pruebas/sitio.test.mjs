// Revisa dist/ tal como se publica. Requiere haber ejecutado build.mjs (npm test lo hace).
import test from 'node:test';
import assert from 'node:assert/strict';
import { globSync, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';

const archivos = globSync('dist/**/*.*').map((r) => r.replaceAll('\\', '/').slice(5));
const existe = new Set(archivos);
const paginas = archivos.filter((r) => r.endsWith('.html')).map((ruta) => ({ ruta, html: readFileSync(`dist/${ruta}`, 'utf8') }));
const uno = (html, re) => { const m = [...html.matchAll(re)]; assert.equal(m.length, 1, `se esperaba una coincidencia de ${re}`); return m[0][1]; };

test('hay más de 3,000 páginas', () => assert.ok(paginas.length > 3000, String(paginas.length)));

test('title, canonical y descripción son únicos', () => {
  for (const [nombre, re] of [['title', /<title>(.*?)<\/title>/g], ['canonical', /<link rel="canonical" href="(.*?)">/g], ['descripción', /<meta name="description" content="(.*?)">/g]]) {
    const vistos = new Map();
    for (const { ruta, html } of paginas) {
      const v = uno(html, re);
      assert.ok(v, `${ruta}: ${nombre} vacío`);
      assert.ok(!vistos.has(v), `${nombre} repetido en ${ruta} y ${vistos.get(v)}: ${v}`);
      vistos.set(v, ruta);
    }
  }
});

test('no hay enlaces internos rotos ni páginas huérfanas', () => {
  const enlazadas = new Set(['index.html']);
  for (const { ruta, html } of paginas) for (const [, destino] of html.matchAll(/(?:href|src)="(?!https?:|#)([^"#]+)/g)) {
    const r = posix.join(posix.dirname(ruta), destino, destino.endsWith('/') ? 'index.html' : '');
    assert.ok(existe.has(r), `${ruta} → ${destino}`);
    if (r !== ruta) enlazadas.add(r);
  }
  for (const { ruta } of paginas) assert.ok(enlazadas.has(ruta), `huérfana: ${ruta}`);
});

test('cada calculadora tiene contenido completo', () => {
  for (const { ruta, html } of paginas) {
    assert.ok(!/NaN|undefined|Infinity|\{\{/.test(html), `${ruta}: valor inválido`);
    assert.ok(html.includes('<meta name="author" content="Esteban Vilela Meca">'), ruta);
    if (!html.includes('data-calc=')) continue;
    assert.ok(/<p class="total">.*?<strong>[^<]+<\/strong>/.test(html), `${ruta}: sin resultado`);
    assert.ok(html.includes('class="formula"') && html.includes('Ejemplo práctico'), `${ruta}: sin fórmula o ejemplo`);
    const faq = JSON.parse(uno(html, /<script type="application\/ld\+json">(.*?)<\/script>/g));
    assert.ok(faq['@type'] === 'FAQPage' && faq.mainEntity.length >= 3, `${ruta}: FAQ`);
    assert.equal(html.split('<!-- Espacio AdSense').length - 1, 4, `${ruta}: espacios AdSense`);
    const n = html.split('<h2>Calculadoras relacionadas</h2>')[1].split('</ul>')[0].split('<li>').length - 1;
    assert.ok(n >= 6 && n <= 8, `${ruta}: ${n} relacionadas`);
  }
});

test('los sitemaps cubren todas las páginas, sin repetir', () => {
  const loc = (f) => [...readFileSync(`dist/${f}`, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const urls = loc('sitemap-index.xml').flatMap((u) => loc(u.split('/').pop()));
  const canonicas = paginas.map((p) => uno(p.html, /<link rel="canonical" href="(.*?)">/g));
  assert.deepEqual(urls.sort(), canonicas.sort());
});

test('el sitio cabe en GitHub Pages y no expone correos', () => {
  const bytes = archivos.reduce((a, r) => a + statSync(`dist/${r}`).size, 0);
  console.log(`Peso de dist/: ${(bytes / 1e6).toFixed(1)} MB en ${archivos.length} archivos`);
  assert.ok(bytes < 1e9);
  for (const { ruta, html } of paginas) assert.ok(!/@gmail/i.test(html), ruta);
});
