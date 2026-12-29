# Calculadoras Perú

Portal estático de calculadoras laborales, por Esteban Vilela Meca.
Sitio: https://esteban828788.github.io/calculadora-liquidacion-peru/

```
node --test       # pruebas
node build.mjs    # genera dist/
```

Requiere Node 22 o posterior. Cada push a `main` ejecuta las pruebas y publica el sitio.

## Agregar una calculadora

1. Copia `src/liquidacion/` como, por ejemplo, `src/cts/`.
2. Cambia el comentario JSON inicial de `index.html`, el contenido, `calculo.js` y sus pruebas.
3. Agrega su enlace en `src/index.html` y en el menú de `src/plantilla.html`.

El sitemap y `canonical` se generan solos. Los enlaces internos se escriben con `{{raiz}}`.

## Conectar un dominio propio

Cambia `SITIO` en `build.mjs` y configura el dominio en Settings → Pages.
