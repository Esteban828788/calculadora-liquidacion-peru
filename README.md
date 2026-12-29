# Calculadoras Perú

Portal estático de calculadoras, por Esteban Vilela Meca. Sin dependencias; requiere Node 22 o posterior.
Sitio: https://esteban828788.github.io/calculadora-liquidacion-peru/

```
npm run build   # genera dist/
npm test        # genera dist/ y ejecuta todas las pruebas
```

Cada push a `main` ejecuta `npm test` y publica solo si pasa.

## Estructura

- `data/`: tasas, sueldos, UIT, montos y rangos. **Editar aquí cambia todas las páginas.**
- `src/js/`: fórmulas compartidas por el generador, el navegador y las pruebas.
- `motores/`: convierten los datos en páginas, uno por categoría.
- `src/*.html` y `src/liquidacion/`: páginas escritas a mano.
- `build.mjs`: plantilla de calculadora, enlaces, buscador y sitemaps.

## Mantenimiento

| Dato | Archivo | Frecuencia |
|---|---|---|
| Tipos de cambio | `data/tasas.json` | Automático, cada día |
| Comisiones, prima y tope de AFP | `data/laboral.json` | Trimestral |
| UIT y sueldo mínimo | `data/laboral.json`; el sueldo mínimo también en `src/liquidacion/calculo.js` | Al publicarse el decreto |

Al editar `data/laboral.json`, cambia también su `actualizado`.

Cada día a la 1:17 a. m. de Perú, GitHub ejecuta `actualizar-tasas.mjs`, prueba, publica y guarda las tasas en `main`. Si la API falla o una tasa cambia más de 50%, el proceso se detiene y el sitio sigue como estaba. Antes de editar en tu computadora, ejecuta `git pull`.

## Conectar un dominio propio

Cambia `SITIO` en `build.mjs` y configura el dominio en Settings → Pages.
