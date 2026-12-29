// Genera dist/ a partir de data/, motores/ y src/. Uso: node build.mjs
import { cpSync, globSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

// CAMBIAR AQUÍ al conectar un dominio propio, por ejemplo 'https://tudominio.com/'.
// Actualiza canonical, sitemaps y robots.txt de todo el sitio. Debe terminar en '/'.
const SITIO = 'https://esteban828788.github.io/calculadora-liquidacion-peru/';

// 1. Datos y fórmulas. Las fórmulas son los mismos archivos que usa el navegador.
const datos = Object.fromEntries(readdirSync('data').map((f) => [f.replace('.json', ''), JSON.parse(readFileSync(join('data', f), 'utf8'))]));
await import('./src/js/comun.js');
const Calc = globalThis.Calc;
Object.assign(Calc.datos, datos);
for (const f of ['monedas', 'salud', 'inversiones', 'laboral', 'porcentajes']) await import(`./src/js/${f}.js`);
const esc = Calc.escapar;

// 2. Categorías y páginas.
const categorias = [];
for (const m of ['monedas', 'salud', 'inversiones', 'laboral', 'porcentajes']) {
  categorias.push(...[(await import(`./motores/${m}.mjs`)).default({ Calc, datos })].flat());
}
const LIQUIDACION = { ruta: 'liquidacion/', etiqueta: 'Liquidación de beneficios sociales', grupo: 'Calculadoras laborales y tributarias' };

const AVISOS = {
  monedas: 'Tipos de cambio referenciales y educativos: no son una oferta de compra o venta. <a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>.',
  salud: 'Resultado orientativo y educativo para adultos. No es un diagnóstico ni reemplaza a un profesional de salud.',
  inversiones: 'Resultado referencial y educativo. No es asesoría financiera ni una promesa de rentabilidad.',
  laboral: 'Resultado referencial. No reemplaza a un contador o abogado laboral.',
  porcentajes: 'Resultado referencial. Verifica los datos antes de usarlo en una compra o contrato.',
  utilidades: 'Resultado referencial. No es una oferta de crédito ni asesoría financiera.',
};
const enlaces = (lista) => `<ul class="enlaces">${lista.map((p) => `<li><a href="{{raiz}}${p.ruta}">${esc(p.etiqueta)}</a></li>`).join('')}</ul>`;
const anuncio = (lugar) => `<!-- Espacio AdSense: ${lugar} -->`;

// De 6 a 8 enlaces: primero los preferidos y luego los vecinos del mismo grupo.
function relacionadas(p, grupo, todas, porRuta) {
  const elegidas = new Set((p.prefiere ?? []).map((r) => porRuta.get(r) ?? (() => { throw new Error(`${p.ruta}: no existe ${r}`); })()));
  const i = grupo.indexOf(p);
  for (let k = 1; elegidas.size < 8 && k < grupo.length; k++) {
    for (const v of [grupo[(i + k) % grupo.length], grupo[(i - k + grupo.length) % grupo.length]]) if (v !== p && elegidas.size < 8) elegidas.add(v);
  }
  for (const v of todas) { if (elegidas.size >= 6) break; if (v !== p) elegidas.add(v); }
  return [...elegidas];
}

function formulario(p) {
  const campos = Calc.definiciones[p.calc].campos.map((c) => {
    const v = p.valores[c.n] ?? c.v;
    const control = c.opciones
      ? `<select id="c-${c.n}" name="${c.n}">${c.opciones.map(([o, t]) => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`
      : `<input type="number" id="c-${c.n}" name="${c.n}" value="${v}" min="${c.min}" max="${c.max}" step="${c.entero ? 1 : 'any'}" inputmode="${c.entero ? 'numeric' : 'decimal'}" required>`;
    return `<div class="campo"><label for="c-${c.n}">${esc(c.e)}</label>${control}</div>`;
  }).join('\n');
  return `<form id="formulario" data-calc="${p.calc}" novalidate>
${campos}
<p id="error" class="error" role="alert"></p>
<button type="submit">${p.calc === 'moneda' ? 'Convertir' : 'Calcular'}</button>
</form>`;
}

function paginaCalculadora(p, cat, relacion) {
  return `<nav class="migas" aria-label="Ruta"><a href="{{inicio}}">Inicio</a> › <a href="{{raiz}}${cat.id}/">${esc(cat.nombre)}</a></nav>
<header class="intro"><h1>${esc(p.h1)}</h1><p>${esc(p.intro)}</p></header>
<div class="calculadora">
${formulario(p)}
<section id="resultado" class="hoja" aria-live="polite" aria-label="Resultado">${Calc.pintar(Calc.ejecutar(p.calc, p.valores))}</section>
</div>
${anuncio('debajo del resultado, lejos del botón')}
<article>
<p class="aviso">${AVISOS[cat.id]} Lee el <a href="{{raiz}}terminos.html">aviso legal</a>.</p>
<h2>Fórmula</h2>
${p.formula.map((f) => `<p class="formula">${esc(f)}</p>`).join('\n')}
${anuncio('entre fórmula y ejemplo')}
<h2>Ejemplo práctico</h2>
<p>${esc(p.ejemplo)}</p>
${p.extra ?? ''}
${anuncio('antes de las preguntas frecuentes')}
<h2>Preguntas frecuentes</h2>
<div id="faq">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}</div>
${anuncio('antes de las calculadoras relacionadas')}
<h2>Calculadoras relacionadas</h2>
${enlaces(relacion)}
<p>Actualizado el <time datetime="${cat.actualizado}">${cat.actualizado.split('-').reverse().join('/')}</time>.</p>
</article>`;
}

const esquemaFaq = (faq) => `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'FAQPage', author: { '@type': 'Person', name: 'Esteban Vilela Meca' },
  mainEntity: faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
}).replace(/</g, '\\u003c')}</script>`;

// 3. Escritura.
const plantilla = readFileSync('src/plantilla.html', 'utf8');
const rellenar = (texto, valores) => texto.replace(/\{\{(\w+)\}\}/g, (_, clave) => {
  if (valores[clave] === undefined) throw new Error(`Falta el dato "${clave}" (${valores.url})`);
  return valores[clave];
});
const menu = categorias.map((c) => `<a href="{{raiz}}${c.id}/">${esc(c.nombre)}</a>`).join('\n      ');
const salida = new Map(); // ruta del archivo → { html, url, categoria, actualizado }

function escribir(archivo, meta, contenido, extras = {}) {
  if (salida.has(archivo)) throw new Error(`Ruta repetida: ${archivo}`);
  const raiz = '../'.repeat(archivo.split('/').length - 1);
  const url = SITIO + archivo.replace(/index\.html$/, '');
  const comunes = { ...extras, raiz, inicio: raiz || './', url };
  const cuerpo = rellenar(rellenar(contenido, { ...comunes, raiz: '{{raiz}}', inicio: '{{inicio}}' }), comunes);
  const html = rellenar(rellenar(plantilla, {
    titulo: esc(meta.titulo), descripcion: esc(meta.descripcion), url, contenido: cuerpo, menu, esquema: meta.esquema ?? '',
    scripts: (meta.scripts ?? []).map((s) => `<script src="${s}" defer></script>`).join('\n  '), raiz: '{{raiz}}', inicio: '{{inicio}}',
  }), comunes);
  mkdirSync(dirname(join('dist', archivo)), { recursive: true });
  writeFileSync(join('dist', archivo), html);
  salida.set(archivo, { html, url, categoria: meta.categoria ?? 'general', actualizado: meta.actualizado });
}

rmSync('dist', { recursive: true, force: true });
cpSync('src', 'dist', { recursive: true, filter: (r) => !/\.html$|\.test\.js$/.test(r) });
const { uit, uitAnio, rmv, igv, onp, afpAporte, afpPrima, afpTopePrima, afpPeriodo, afpComision } = datos.laboral;
writeFileSync('dist/js/datos.js', `Object.assign(Calc.datos, ${JSON.stringify({ tasas: datos.tasas, monedas: datos.monedas, laboral: { uit, uitAnio, rmv, igv, onp, afpAporte, afpPrima, afpTopePrima, afpPeriodo, afpComision } })});\n`);

const indice = [[LIQUIDACION.etiqueta, LIQUIDACION.ruta, '']];
for (const cat of categorias) {
  const lista = cat.id === 'laboral' ? [LIQUIDACION, ...cat.paginas] : cat.paginas;
  const porRuta = new Map(lista.map((p) => [p.ruta, p]));
  const grupos = Map.groupBy(lista, (p) => p.grupo);
  for (const p of cat.paginas) {
    escribir(`${p.ruta}index.html`, {
      ...p, categoria: cat.id, actualizado: cat.actualizado, esquema: esquemaFaq(p.faq),
      scripts: ['comun', 'datos', ...cat.scripts, 'herramienta'].map((s) => `{{raiz}}js/${s}.js`),
    }, paginaCalculadora(p, cat, relacionadas(p, grupos.get(p.grupo), lista, porRuta)));
    indice.push([p.etiqueta, p.ruta, p.calc === 'moneda' ? `${p.valores.de ?? ''} ${p.valores.a ?? ''}`.trim() : '']);
  }
  const [principales, ...resto] = grupos;
  escribir(`${cat.id}/index.html`, {
    titulo: `${cat.nombre}: calculadoras y tablas`, descripcion: `${cat.resumen} ${Calc.corto(lista.length)} páginas con fórmula, ejemplo y resultado.`, categoria: cat.id, actualizado: cat.actualizado,
  }, `<nav class="migas" aria-label="Ruta"><a href="{{inicio}}">Inicio</a></nav>
<header class="intro"><h1>${esc(cat.nombre)}</h1><p>${esc(cat.resumen)}</p></header>
<section class="directorio"><h2>${esc(principales[0])}</h2>${enlaces(principales[1])}
<h2>Resultados listos para consultar</h2>
${resto.map(([g, ps]) => `<details><summary>${esc(g)} (${ps.length})</summary>${enlaces(ps)}</details>`).join('\n')}</section>
<p class="aviso">${AVISOS[cat.id]}</p>`);
}

const laboral = categorias.find((c) => c.id === 'laboral');
const extras = {
  total: Calc.corto(indice.length),
  tarjetas: categorias.map((c) => `<li><h2><a href="{{raiz}}${c.id}/">${esc(c.nombre)}</a></h2><p>${esc(c.resumen)}</p></li>`).join('\n'),
  relacionadas: enlaces(laboral.paginas.filter((p) => p.grupo === LIQUIDACION.grupo)),
};
// Páginas escritas a mano: empiezan con un comentario JSON (titulo, descripcion, actualizado, scripts, categoria).
for (const ruta of globSync('**/*.html', { cwd: 'src' }).map((r) => r.replaceAll('\\', '/')).filter((r) => r !== 'plantilla.html').sort()) {
  const partes = readFileSync(join('src', ruta), 'utf8').match(/^<!--(\{[\s\S]*?\})-->\s*([\s\S]*)$/);
  if (!partes) throw new Error(`${ruta}: falta el comentario JSON inicial`);
  escribir(ruta, JSON.parse(partes[1]), partes[2].trim(), extras);
}
writeFileSync('dist/buscador.json', JSON.stringify(indice));

// 4. Sitemaps: uno por categoría y un índice.
const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';
const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const mapas = Map.groupBy(salida.values(), (p) => p.categoria);
for (const [cat, ps] of mapas) {
  writeFileSync(`dist/sitemap-${cat}.xml`, `${XML}<urlset ${NS}>\n${ps.map((p) => `<url><loc>${p.url}</loc><lastmod>${p.actualizado}</lastmod></url>`).join('\n')}\n</urlset>\n`);
}
writeFileSync('dist/sitemap-index.xml', `${XML}<sitemapindex ${NS}>\n${[...mapas].map(([cat, ps]) => `<sitemap><loc>${SITIO}sitemap-${cat}.xml</loc><lastmod>${ps.map((p) => p.actualizado).sort().at(-1)}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}sitemap-index.xml\n`);

// 5. Detiene la publicación si hay enlaces internos rotos.
const archivos = new Set(globSync('dist/**/*.*').map((r) => r.replaceAll('\\', '/').slice(5)));
for (const [archivo, { html }] of salida) {
  for (const [, destino] of html.matchAll(/(?:href|src)="(?!https?:|#)([^"#]+)/g)) {
    let r = posix.join(posix.dirname(archivo), destino);
    if (destino.endsWith('/')) r = posix.join(r, 'index.html');
    if (!archivos.has(r)) throw new Error(`${archivo}: enlace roto a ${destino}`);
  }
}
for (const [cat, ps] of mapas) console.log(`${cat.padEnd(12)} ${ps.length}`);
console.log(`${'TOTAL'.padEnd(12)} ${salida.size}`);
