export default ({ Calc: C, datos }) => {
  const { monedas, tasas, conversiones } = datos;
  const fecha = tasas.actualizado.split('-').reverse().join('/');
  const paginas = [];
  const formula = ['valor convertido = monto × tipo de cambio', 'tipo de cambio = unidades de la moneda de destino por 1 USD ÷ unidades de la moneda de origen por 1 USD'];
  const margenes = (monto, r, x, a) => C.tabla({
    titulo: `Cuánto recibirías por ${C.corto(monto)} ${monto === 1 ? x.singular : x.plural} según el margen`, cab: ['Margen de la entidad', 'Recibes', 'Diferencia'],
    filas: [0, 1, 2, 3, 5].map((m) => [m ? `${m}%` : 'Sin margen', `${C.cambio(monto * r * (1 - m / 100))} ${a}`, `${C.cambio(monto * r * m / 100)} ${a}`]),
  });
  const slugPar = (de, a) => `monedas/${monedas[de].slug}-a-${monedas[a].slug}/`;

  paginas.push({
    ruta: 'monedas/conversor/', grupo: 'Conversor general', etiqueta: 'Conversor de monedas',
    titulo: 'Conversor de monedas: 34 divisas en línea', h1: 'Conversor de monedas',
    descripcion: `Convierte entre 34 monedas de América, Europa y Asia. Tasas de referencia del ${fecha}, con actualización en línea cuando está disponible.`,
    intro: 'Elige dos monedas y escribe el monto. Si hay conexión con el servicio de tasas, el resultado se actualiza solo.',
    calc: 'moneda', valores: {}, formula,
    ejemplo: C.ejecutar('moneda', { monto: 250, de: 'EUR', a: 'PEN' }).frase,
    faq: [
      ['¿De dónde salen las tasas?', `De un servicio público de tipos de cambio de referencia. La tasa guardada es del ${fecha}.`],
      ['¿Es el mismo tipo de cambio que el de mi banco?', 'No. Es una referencia del mercado. Bancos y casas de cambio usan un precio de compra y otro de venta.'],
      ['¿Qué pasa si no hay conexión?', 'El conversor usa la tasa guardada y muestra su fecha junto al resultado.'],
    ],
  });

  const codigos = Object.keys(monedas);
  for (const de of codigos) for (const a of codigos) {
    if (de === a) continue;
    const [x, y] = [monedas[de], monedas[a]];
    const r = tasas.tasas[a] / tasas.tasas[de];
    // Monto de ejemplo legible para cada moneda: cerca de 100 dólares, redondeado.
    const crudo = 100 * tasas.tasas[de];
    const monto = Number(crudo.toPrecision(1));
    const via = ['USD', 'EUR', 'PEN'].filter((k) => k !== de && k !== a);
    paginas.push({
      ruta: slugPar(de, a), grupo: `Desde ${x.plural}`, etiqueta: `${mayus(x.plural)} a ${y.plural}`,
      titulo: `${mayus(x.plural)} a ${y.plural} (${de} a ${a}) hoy`, h1: `Convertir ${x.plural} a ${y.plural}`,
      descripcion: `1 ${de} equivale a ${C.tasa(r)} ${a} (referencia del ${fecha}). Convierte ${x.plural} a ${y.plural} y revisa la tabla de montos.`,
      intro: `Con la tasa de referencia del ${fecha}, 1 ${x.singular} (${x.pais}) equivale a ${C.tasa(r)} ${y.plural} (${y.pais}).`,
      calc: 'moneda', valores: { monto, de, a }, formula,
      ejemplo: `Tienes ${C.corto(monto)} ${x.plural} y quieres ${y.plural}. Multiplicas ${C.corto(monto)} por ${C.tasa(r)} y obtienes cerca de ${C.cambio(monto * r)} ${y.plural}. Si la entidad cobra un margen de 3%, recibirías ${C.cambio(monto * r * 0.97)}.`,
      extra: margenes(monto, r, x, a) + C.tabla({
        titulo: `${C.corto(monto)} ${x.plural} en otras monedas`, cab: ['Moneda', 'Equivalencia'],
        filas: via.map((k) => [mayus(monedas[k].plural), `${C.cambio(monto * tasas.tasas[k] / tasas.tasas[de])} ${k}`]),
      }),
      faq: [
        [`¿Cuánto es 1 ${x.singular} en ${y.plural}?`, `Con la tasa del ${fecha}, 1 ${de} equivale a ${C.tasa(r)} ${a}.`],
        [`¿Cuánto es 1 ${y.singular} en ${x.plural}?`, `Al revés, 1 ${a} equivale a ${C.tasa(1 / r)} ${de}.`],
        [`¿Cuántos ${de} necesito para tener 100 ${a}?`, `Cerca de ${C.cambio(100 / r)} ${x.plural}, sin contar el margen de la entidad.`],
      ],
      prefiere: [slugPar(a, de), 'monedas/conversor/'],
    });
  }

  for (const par of conversiones.paresConMontos) {
    const [de, a] = par.split('-');
    const [x, y] = [monedas[de], monedas[a]];
    const r = tasas.tasas[a] / tasas.tasas[de];
    for (const m of conversiones.montos) {
      const nombre = m === 1 ? x.singular : x.plural;
      const slug = m === 1 ? x.singular.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : x.slug;
      const v = m * r;
      paginas.push({
        ruta: `monedas/${m}-${slug}-a-${y.slug}/`, grupo: `Montos de ${x.plural} a ${y.plural}`, etiqueta: `${C.corto(m)} ${nombre} a ${y.plural}`,
        titulo: `${C.corto(m)} ${nombre} a ${y.plural}: ¿cuánto es hoy?`, h1: `¿Cuánto es ${C.corto(m)} ${nombre} en ${y.plural}?`,
        descripcion: `${C.corto(m)} ${de} son ${C.cambio(v)} ${a} con la tasa de referencia del ${fecha}. Mira cuánto recibirías según el margen de tu banco.`,
        intro: `${C.corto(m)} ${nombre} ${m === 1 ? 'equivale' : 'equivalen'} a ${C.cambio(v)} ${y.plural} con la tasa de referencia del ${fecha}.`,
        calc: 'moneda', valores: { monto: m, de, a }, formula,
        ejemplo: `Si cambias ${C.corto(m)} ${nombre} en una entidad con margen de 2%, recibes ${C.cambio(v * 0.98)} ${y.plural} en lugar de ${C.cambio(v)}. La diferencia es de ${C.cambio(v * 0.02)}.`,
        extra: margenes(m, r, x, a) + C.tabla({
          titulo: `Si el tipo de cambio se mueve`, cab: ['Tipo de cambio', `${C.corto(m)} ${de}`],
          filas: [-5, -2, 0, 2, 5].map((d) => [`${C.tasa(r * (1 + d / 100))} (${d > 0 ? '+' : ''}${d}%)`, `${C.cambio(v * (1 + d / 100))} ${a}`]),
        }),
        faq: [
          [`¿Cuánto es ${C.corto(m)} ${de} en ${a}?`, `${C.cambio(v)} ${y.plural}, con la tasa de referencia del ${fecha}.`],
          [`¿Cuántos ${x.plural} necesito para tener ${C.corto(m)} ${m === 1 ? y.singular : y.plural}?`, `Necesitas cerca de ${C.cambio(m / r)} ${x.plural}.`],
          ['¿Por qué mi banco me da otro monto?', `Porque aplica un margen. Con 3% de margen, por ${C.corto(m)} ${nombre} recibirías ${C.cambio(v * 0.97)} ${y.plural}.`],
        ],
        prefiere: [slugPar(de, a), slugPar(a, de)],
      });
    }
  }
  return { id: 'monedas', nombre: 'Monedas', actualizado: tasas.actualizado, scripts: ['monedas'], resumen: 'Conversor de 34 monedas y equivalencias entre soles, dólares y euros.', paginas };
};
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
