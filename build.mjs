// Genera dist/ a partir de src/. Uso: node build.mjs
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// CAMBIAR AQUÍ al conectar un dominio propio, por ejemplo 'https://tudominio.com/'.
// Actualiza canonical, sitemap.xml y robots.txt de todo el sitio. Debe terminar en '/'.
const SITIO = 'https://esteban828788.github.io/calculadora-liquidacion-peru/';

const plantilla = readFileSync('src/plantilla.html', 'utf8');
const escapar = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const rellenar = (texto, datos) => texto.replace(/\{\{(\w+)\}\}/g, (_, clave) => {
  if (datos[clave] === undefined) throw new Error(`Falta el dato "${clave}" (${datos.url})`);
  return datos[clave];
});

rmSync('dist', { recursive: true, force: true });
cpSync('src', 'dist', { recursive: true, filter: (r) => !/\.html$|\.test\.js$/.test(r) });

const paginas = globSync('**/*.html', { cwd: 'src' })
  .map((r) => r.replaceAll('\\', '/')).filter((r) => r !== 'plantilla.html').sort()
  .map((ruta) => {
    // Cada página empieza con un comentario JSON: titulo, descripcion, actualizado y scripts (opcional).
    const partes = readFileSync(join('src', ruta), 'utf8').match(/^<!--(\{[\s\S]*?\})-->\s*([\s\S]*)$/);
    if (!partes) throw new Error(`${ruta}: falta el comentario JSON inicial`);
    const meta = JSON.parse(partes[1]);
    const raiz = '../'.repeat(ruta.split('/').length - 1);
    const datos = {
      titulo: escapar(meta.titulo),
      descripcion: escapar(meta.descripcion),
      url: SITIO + ruta.replace(/index\.html$/, ''),
      raiz,
      inicio: raiz || './',
      scripts: (meta.scripts ?? []).map((s) => `<script src="${s}" defer></script>`).join('\n  '),
    };
    const html = rellenar(rellenar(plantilla, { ...datos, raiz: '{{raiz}}', inicio: '{{inicio}}', contenido: partes[2].trim() }), datos);
    mkdirSync(dirname(join('dist', ruta)), { recursive: true });
    writeFileSync(join('dist', ruta), html);
    return { ruta, html, url: datos.url, actualizado: meta.actualizado };
  });

// Detiene la publicación si algún enlace interno o archivo no existe.
for (const { ruta, html } of paginas) {
  for (const [, destino] of html.matchAll(/(?:href|src)="(?!https?:|#)([^"#]+)/g)) {
    const archivo = join('dist', dirname(ruta), destino, destino.endsWith('/') ? 'index.html' : '');
    if (!existsSync(archivo)) throw new Error(`${ruta}: enlace roto a ${destino}`);
  }
}

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `  <url><loc>${p.url}</loc><lastmod>${p.actualizado}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}sitemap.xml\n`);
console.log(`${paginas.length} páginas generadas en dist/`);
