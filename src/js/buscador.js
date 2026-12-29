(function () {
  'use strict';
  const campo = document.getElementById('buscar');
  const lista = document.getElementById('resultados');
  const estado = document.getElementById('estado');
  // Sin tildes ni comas de miles: "dolar 1000" encuentra "1,000 dólares".
  const limpiar = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f,]/g, '');
  let indice;
  const cargar = () => (indice ??= fetch('buscador.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((filas) => filas.map(([etiqueta, ruta, claves]) => ({ etiqueta, ruta, texto: limpiar(etiqueta + ' ' + ruta.replace(/[-/]/g, ' ') + ' ' + claves) })))
    .catch((e) => { indice = undefined; throw e; }));

  async function buscar() {
    const consulta = campo.value;
    const palabras = limpiar(consulta).split(/\s+/).filter(Boolean);
    if (!palabras.length) { lista.replaceChildren(); estado.textContent = ''; return; }
    try {
      const filas = await cargar();
      if (campo.value !== consulta) return;
      const hallados = filas.filter((f) => palabras.every((p) => f.texto.includes(p)))
        .sort((a, b) => a.etiqueta.length - b.etiqueta.length);
      estado.textContent = hallados.length
        ? hallados.length + (hallados.length === 1 ? ' resultado' : ' resultados') + (hallados.length > 30 ? '. Mostramos los primeros 30: agrega otra palabra para precisar.' : '.')
        : 'Sin resultados. Prueba con menos palabras o revisa las categorías.';
      lista.replaceChildren(...hallados.slice(0, 30).map((f) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = f.ruta;
        a.textContent = f.etiqueta;
        li.append(a);
        return li;
      }));
    } catch {
      estado.textContent = 'No se pudo cargar el buscador. Usa las categorías de abajo.';
    }
  }
  campo.addEventListener('focus', () => cargar().catch(() => {}));
  campo.addEventListener('input', buscar);
  if (campo.value) buscar();
})();
