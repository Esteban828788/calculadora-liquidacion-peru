(function () {
  'use strict';
  const { calcular, REGIMENES } = window.Liquidacion;
  const $ = (id) => document.getElementById(id);
  const formulario = $('formulario');

  const numero = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const soles = (n) => 'S/ ' + numero(n);
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  const lapso = (t) => plural(t.meses, 'mes', 'meses') + ' y ' + plural(t.dias, 'día', 'días');

  function crear(etiqueta, texto, clase) {
    const el = document.createElement(etiqueta);
    el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  }

  function leer() {
    const f = new FormData(formulario);
    // El navegador vacía un número mal escrito; badInput evita tratarlo como cero.
    for (const campo of formulario.querySelectorAll('input')) {
      if (campo.validity.badInput) throw new Error('Revisa el campo: ' + campo.labels[0].textContent + '.');
    }
    const datos = Object.fromEntries(f);
    for (const casilla of ['asignacionFamiliar', 'eps', 'navidadImpaga']) datos[casilla] = f.has(casilla);
    return datos;
  }

  function conceptos(r) {
    const mitad = (factor) => (factor === 0.5 ? ' × 50%' : '');
    const tiempo = (t) => ' × (' + t.meses + ' ÷ 12 + ' + t.dias + ' ÷ 360)';
    const filas = [];
    if (r.regimen.cts) {
      filas.push(['CTS trunca', r.cts,
        '(' + numero(r.base) + ' + ' + numero(r.recibida) + ' ÷ 6)' + tiempo(r.tCts) + mitad(r.regimen.cts)]);
    }
    if (r.regimen.gratificacion) {
      filas.push([r.navidadExigible && !r.navidadPagada ? 'Gratificación de Navidad' : 'Gratificación trunca', r.gratificacion,
        r.navidadPagada ? 'Ya pagada en diciembre' : numero(r.base) + ' ÷ 6 × ' + plural(r.mesesGrati, 'mes completo', 'meses completos') + mitad(r.regimen.gratificacion)]);
      filas.push(['Bonificación extraordinaria', r.bonificacion, numero(r.gratificacion) + ' × ' + (r.tasa * 100) + '%']);
    }
    filas.push(['Vacaciones truncas', r.vacaciones, numero(r.base) + tiempo(r.tVac) + mitad(r.regimen.vacaciones)]);
    if (r.diasPendientes) {
      filas.push(['Vacaciones pendientes', r.pendientes, numero(r.base) + ' ÷ 30 × ' + plural(r.diasPendientes, 'día', 'días')]);
    }
    return filas;
  }

  function notas(r, datos) {
    const lista = [];
    if (!r.cumpleUnMes) lista.push('Con menos de un mes de servicios no se generan beneficios truncos.');
    if (r.asignacion) lista.push('La remuneración incluye ' + soles(r.asignacion) + ' de asignación familiar.');
    if (r.regimen.cts && r.estimada && r.recibida) {
      lista.push('Estimamos en ' + soles(r.recibida) + ' tu última gratificación. Puedes poner el monto exacto en «Más datos».');
    }
    if (datos.regimen === 'pequena') lista.push('Suponemos que la mitad de cada beneficio se prorratea como en el régimen general. Mira «Supuestos en pequeña empresa».');
    if (Number(datos.sueldo) < r.rmv) {
      lista.push('El sueldo es menor al mínimo de ' + soles(r.rmv) + '. Si trabajas jornada completa, revisa ese dato.');
    }
    if (/-07-(0\d|1[0-4])$/.test(datos.cese) && r.regimen.gratificacion) {
      lista.push('El cálculo no suma la gratificación de enero a junio. Si no la cobraste, consúltala con tu empleador.');
    }
    return lista;
  }

  function mostrar(datos) {
    const r = calcular(datos);
    const anios = Math.floor(r.servicio.meses / 12);
    $('resumen').textContent = r.regimen.nombre + '. Tiempo de servicios: ' + (anios ? plural(anios, 'año', 'años') + ', ' : '')
      + lapso({ meses: r.servicio.meses % 12, dias: r.servicio.dias }) + '.';
    $('conceptos').replaceChildren(...conceptos(r).map(([nombre, valor, operacion]) => {
      const fila = document.createElement('div');
      fila.append(crear('dt', nombre), crear('dd', soles(valor)), crear('dd', operacion, 'operacion'));
      return fila;
    }));
    $('total').textContent = soles(r.total);
    $('notas').replaceChildren(...notas(r, datos).map((n) => crear('li', n)));
    $('comparacion').replaceChildren(...Object.keys(REGIMENES).map((clave) => {
      // La gratificación escrita corresponde solo al régimen elegido; en los otros se estima.
      const otro = clave === datos.regimen ? r : calcular({ ...datos, regimen: clave, gratificacionRecibida: '' });
      const fila = crear('tr', '', clave === datos.regimen ? 'actual' : '');
      const titulo = crear('th', REGIMENES[clave].nombre);
      titulo.scope = 'row';
      fila.append(titulo, crear('td', soles(otro.total)));
      return fila;
    }));
    $('vacio').hidden = true;
    $('detalle').hidden = false;
  }

  function limpiar() {
    $('error').textContent = '';
    $('detalle').hidden = true;
    $('vacio').hidden = false;
  }

  function alternarNavidad() {
    const aplica = /-12-(1[5-9]|2\d|3[01])$/.test($('cese').value)
      && formulario.elements.regimen.value !== 'micro';
    $('campo-navidad').hidden = !aplica;
    if (!aplica) formulario.elements.navidadImpaga.checked = false;
  }

  // Al cambiar un dato se oculta el resultado anterior para no mostrar un monto desfasado.
  formulario.addEventListener('input', () => { alternarNavidad(); limpiar(); });

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limpiar();
    try {
      mostrar(leer());
      $('resultado').focus({ preventScroll: true });
      $('resultado').scrollIntoView({ block: 'nearest' });
    } catch (e) {
      $('error').textContent = e.message;
    }
  });

  $('imprimir').addEventListener('click', () => window.print());
  alternarNavidad();

  // FAQ Schema generado desde las preguntas visibles, para que nunca difieran.
  const esquema = document.createElement('script');
  esquema.type = 'application/ld+json';
  esquema.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    author: { '@type': 'Person', name: document.querySelector('meta[name="author"]').content },
    mainEntity: [...document.querySelectorAll('#faq details')].map((d) => ({
      '@type': 'Question',
      name: d.querySelector('summary').textContent,
      acceptedAnswer: { '@type': 'Answer', text: d.querySelector('p').textContent },
    })),
  });
  document.head.append(esquema);
})();
