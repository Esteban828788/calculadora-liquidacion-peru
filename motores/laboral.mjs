export default ({ Calc: C, datos }) => {
  const d = datos.laboral;
  const s = (n) => C.dinero(n);
  const S = (n) => `S/ ${C.corto(n)}`;
  const paginas = [];
  const enlace = '<p>La mitad del beneficio viene del régimen MYPE. El prorrateo por meses es un supuesto pendiente de revisión por un contador: mira <a href="{{raiz}}liquidacion/#pequena-empresa">cómo lo aplicamos</a>.</p>';
  const F = {
    cts: ['remuneración computable = sueldo + gratificación ÷ 6', 'CTS = remuneración computable × (meses ÷ 12 + días ÷ 360)', 'pequeña empresa: CTS × 50%'],
    gratificacion: ['gratificación = sueldo × meses completos ÷ 6', 'bonificación = gratificación × 9%, o 6.75% con EPS', 'pequeña empresa: media remuneración por semestre'],
    vacaciones: ['vacaciones = sueldo × (meses ÷ 12 + días ÷ 360)', 'micro y pequeña empresa: el resultado se multiplica por 50%'],
    quinta: ['ingreso anual = sueldo × 12 + 2 gratificaciones con bonificación', 'renta neta = ingreso anual − 7 UIT', 'tramos: 8% hasta 5 UIT, 14% hasta 20, 17% hasta 35, 20% hasta 45 y 30% por encima'],
    igv: [`IGV = valor de venta × ${d.igv}%`, `valor sin IGV = total ÷ ${1 + d.igv / 100}`],
    'onp-afp': [`ONP = sueldo × ${d.onp}%`, `AFP = aporte de ${d.afpAporte}% + prima de ${d.afpPrima}% + comisión`],
  };
  const base = (ruta, etiqueta, titulo, descripcion, intro, calc, faq) => paginas.push({ ruta: `${ruta}/`, grupo: 'Calculadoras laborales y tributarias', etiqueta, titulo, h1: titulo, descripcion, intro, calc, valores: {}, formula: F[calc], ejemplo: C.ejecutar(calc).frase, extra: calc === 'cts' || calc === 'gratificacion' ? enlace : '', faq });

  base('cts', 'CTS', 'Calculadora de CTS en Perú', 'Calcula tu depósito de CTS de mayo o noviembre en régimen general o pequeña empresa, con cada operación.', 'Calcula tu depósito semestral con el sueldo y los meses trabajados.', 'cts', [
    ['¿Cuándo se deposita la CTS?', 'Dentro de los primeros 15 días de mayo y noviembre.'],
    ['¿Qué meses cubre cada depósito?', 'El de mayo cubre noviembre a abril. El de noviembre cubre mayo a octubre.'],
    ['¿La microempresa paga CTS?', 'No, si está inscrita en el REMYPE y el trabajador pertenece a ese régimen.']]);
  base('gratificacion', 'Gratificación', 'Calculadora de gratificación en Perú', 'Calcula tu gratificación de julio o diciembre y la bonificación de 9% o 6.75%, en régimen general o pequeña empresa.', 'Calcula lo que recibes en Fiestas Patrias o Navidad.', 'gratificacion', [
    ['¿Cuándo se paga?', 'En la primera quincena de julio y de diciembre.'],
    ['¿Cómo se cuentan los meses?', 'Solo cuentan los meses calendario completos: enero a junio para julio, y julio a diciembre para diciembre.'],
    ['¿Qué es la bonificación de 9%?', 'Un monto adicional equivalente a lo que el empleador habría aportado a EsSalud. Con EPS es 6.75%.']]);
  base('vacaciones', 'Vacaciones', 'Calculadora de vacaciones en Perú', 'Calcula el pago por vacaciones completas o truncas en régimen general y en micro o pequeña empresa.', 'Calcula vacaciones completas o truncas según los meses trabajados.', 'vacaciones', [
    ['¿Cuántos días de vacaciones corresponden?', '30 días por año en el régimen general y 15 en micro y pequeña empresa.'],
    ['¿Qué son las vacaciones truncas?', 'El pago proporcional por el año que no completaste al dejar el trabajo.'],
    ['¿Puedo vender mis vacaciones?', 'En el régimen general puedes acordar por escrito reducir el descanso de 30 a 15 días a cambio de 15 días de remuneración.']]);
  base('quinta-categoria', 'Renta de quinta categoría', 'Calculadora de renta de quinta categoría', `Estima tu impuesto a la renta de quinta categoría por tramos, con la UIT ${d.uitAnio} de ${s(d.uit)}.`, `Estima el impuesto anual sobre tu sueldo. Usa la UIT ${d.uitAnio}; se actualizará al publicarse la siguiente.`, 'quinta', [
    ['¿Desde qué sueldo se paga?', `Con dos gratificaciones, cuando el ingreso anual supera 7 UIT: cerca de ${s(7 * d.uit / 14.18)} al mes.`],
    ['¿Quién paga el impuesto?', 'Tu empleador lo retiene de tu sueldo y lo entrega a SUNAT.'],
    ['¿Por qué mi retención mensual es distinta?', 'El procedimiento de SUNAT recalcula durante el año y considera pagos adicionales.']]);
  base('igv', 'IGV: sumar o quitar', 'Calculadora de IGV en Perú', `Suma o quita el IGV de ${d.igv}% a cualquier monto y revisa el valor de venta, el impuesto y el total.`, 'Elige si tu monto ya incluye el impuesto.', 'igv', [
    ['¿Cómo quito el IGV de un precio?', `Divide el total entre ${1 + d.igv / 100}. No restes ${d.igv}%: el resultado sería incorrecto.`],
    ['¿El 18% incluye el IPM?', 'Sí. La tasa general de 18% suma el IGV y el Impuesto de Promoción Municipal.'],
    ['¿Todos aplican 18%?', 'No. Hay operaciones exoneradas y una tasa especial para ciertos restaurantes, hoteles y alojamientos MYPE.']]);
  base('onp-vs-afp', 'ONP vs AFP', 'Comparador de descuentos ONP vs AFP', 'Compara cuánto descuentan de tu sueldo la ONP y cada AFP, con aporte, prima de seguro y comisión.', 'Compara el descuento mensual. No predice cuál dará una mejor pensión.', 'onp-afp', [
    ['¿Cuál descuenta menos?', `La ONP descuenta ${d.onp}%. En AFP el total depende de la comisión y la prima.`],
    ['¿Cuál es la diferencia principal?', 'En la ONP aportas a un fondo común con reglas de pensión. En la AFP acumulas un fondo propio que puede subir o bajar.'],
    ['¿Debo elegir solo por el descuento?', 'No. Importan tus años de aporte, tu edad y las reglas de pensión vigentes.']]);

  const sueldos = (carpeta, calc, regimenes, crear) => {
    for (const x of d.sueldos) for (const [slug, nombre, valores] of regimenes) {
      const r = C.ejecutar(calc, { sueldo: x, ...valores });
      const p = crear(x, r, valores, nombre);
      paginas.push({
        ruta: `${carpeta}/sueldo-${x}${slug}/`, calc, valores: { sueldo: x, ...valores }, formula: F[calc], ...p,
        prefiere: [`${carpeta}/`, ...['cts', 'gratificacion', 'vacaciones'].filter((k) => k !== carpeta).map((k) => `${k}/sueldo-${x}-regimen-general/`), 'liquidacion/'],
      });
    }
  };
  const dos = (b) => [['-regimen-general', 'régimen general', { regimen: 'general' }], b];
  const pequena = ['-pequena-empresa', 'pequeña empresa', { regimen: 'pequena' }];

  sueldos('cts', 'cts', dos(pequena), (x, r, v, nombre) => ({
    grupo: `CTS por sueldo, ${nombre}`, etiqueta: `CTS con ${S(x)}, ${nombre}`,
    titulo: `CTS con sueldo de ${S(x)}: ${nombre}`, h1: `CTS con un sueldo de ${S(x)} en ${nombre}`,
    descripcion: `Con ${S(x)} en ${nombre}, la CTS de un semestre completo es ${s(r.valor)}. Revisa el monto por meses y con asignación familiar.`,
    intro: `El depósito por un semestre completo es ${s(r.valor)}; por un año, ${s(r.valor * 2)}.`,
    ejemplo: `Si empezaste a mitad del semestre y trabajaste 3 meses, el depósito sería ${s(r.valor / 2)}, suponiendo la misma gratificación.`,
    extra: C.tabla({ titulo: 'Con asignación familiar', cab: ['Caso', 'Base mensual', 'CTS del semestre'], filas: [['Sin asignación', x], ['Con asignación', x + d.rmv / 10]].map(([k, b]) => [k, s(b), s(C.ejecutar('cts', { sueldo: b, ...v }).valor)]) }) + (v.regimen === 'pequena' ? enlace : ''),
    faq: [
      [`¿Cuánto es mi CTS si gano ${S(x)}?`, `En ${nombre}, ${s(r.valor)} por cada semestre completo.`],
      ['¿Cuánto cambia en el otro régimen?', `En ${v.regimen === 'general' ? 'pequeña empresa' : 'régimen general'} sería ${s(C.ejecutar('cts', { sueldo: x, regimen: v.regimen === 'general' ? 'pequena' : 'general' }).valor)}.`],
      ['¿Cuándo me la depositan?', 'Hasta el 15 de mayo y hasta el 15 de noviembre.']],
  }));
  sueldos('gratificacion', 'gratificacion', dos(pequena), (x, r, v, nombre) => {
    const eps = C.ejecutar('gratificacion', { sueldo: x, ...v, seguro: 'eps' }).valor;
    return {
      grupo: `Gratificación por sueldo, ${nombre}`, etiqueta: `Gratificación con ${S(x)}, ${nombre}`,
      titulo: `Gratificación con ${S(x)}: ${nombre}`, h1: `Gratificación con un sueldo de ${S(x)} en ${nombre}`,
      descripcion: `Con ${S(x)} en ${nombre} recibes ${s(r.valor)} de gratificación con bonificación por un semestre completo. Tabla por meses.`,
      intro: `Por un semestre completo recibes ${s(r.valor)}, con la bonificación de 9% incluida.`,
      ejemplo: `Si trabajaste 4 meses completos del semestre, recibirías ${s(C.ejecutar('gratificacion', { sueldo: x, ...v, meses: 4 }).valor)}.`,
      extra: C.tabla({ titulo: 'EsSalud frente a EPS, semestre completo', cab: ['Seguro', 'Bonificación', 'Total'], filas: [['EsSalud', '9%', s(r.valor)], ['EPS', '6.75%', s(eps)]] }) + (v.regimen === 'pequena' ? enlace : ''),
      faq: [
        [`¿Cuánto es mi gratificación si gano ${S(x)}?`, `En ${nombre}, ${s(r.valor)} con bonificación por seis meses completos.`],
        ['¿Y si tengo EPS?', `La bonificación baja a 6.75% y el total sería ${s(eps)}.`],
        ['¿Me descuentan AFP u ONP?', 'No. La gratificación no tiene descuento de pensión, aunque puede tener retención de quinta categoría.']],
    };
  });
  sueldos('vacaciones', 'vacaciones', dos(['-mype', 'micro o pequeña empresa', { regimen: 'mype' }]), (x, r, v, nombre) => {
    const dias = v.regimen === 'mype' ? 15 : 30;
    return {
      grupo: `Vacaciones por sueldo, ${nombre}`, etiqueta: `Vacaciones con ${S(x)}, ${nombre}`,
      titulo: `Vacaciones con ${S(x)}: ${nombre}`, h1: `Pago de vacaciones con un sueldo de ${S(x)} en ${nombre}`,
      descripcion: `Con ${S(x)} en ${nombre}, ${dias} días de vacaciones equivalen a ${s(r.valor)}. Calcula vacaciones truncas y pago por día.`,
      intro: `Por un año completo corresponden ${dias} días, equivalentes a ${s(r.valor)} brutos. Cada día vale ${s(x / 30)}.`,
      ejemplo: `Si renuncias 7 meses después de tu aniversario, las vacaciones truncas serían ${s(C.ejecutar('vacaciones', { sueldo: x, ...v, meses: 7 }).valor)}.`,
      extra: C.tabla({ titulo: 'Días de vacaciones y su valor', cab: ['Días', 'Monto bruto', 'Después de ONP (13%)'], filas: [1, 7, 15, ...(dias === 30 ? [30] : [])].map((k) => [String(k), s(x / 30 * k), s(x / 30 * k * 0.87)]) }),
      faq: [
        [`¿Cuánto vale un día de vacaciones si gano ${S(x)}?`, `${s(x / 30)} brutos: el sueldo mensual dividido entre 30.`],
        ['¿Cuánto me pagan por las truncas?', `Por cada mes completo trabajado, ${s(r.valor / 12)}.`],
        ['¿Tienen descuentos?', 'Sí. Están afectas a AFP u ONP y, si corresponde, a quinta categoría.']],
    };
  });
  sueldos('quinta-categoria', 'quinta', [['', '', {}]], (x, r) => ({
    grupo: 'Quinta categoría por sueldo', etiqueta: `Quinta categoría con ${S(x)}`,
    titulo: `Quinta categoría con sueldo de ${S(x)}`, h1: `Renta de quinta categoría con un sueldo de ${S(x)}`,
    descripcion: r.valor ? `Con ${S(x)} al mes, el impuesto anual estimado es ${s(r.valor)}, cerca de ${s(r.valor / 12)} mensuales. Cálculo por tramos con UIT ${d.uitAnio}.` : `Con ${S(x)} al mes y dos gratificaciones no se paga quinta categoría con la UIT ${d.uitAnio}. Revisa el cálculo y el límite.`,
    intro: r.frase,
    ejemplo: `Si recibes además ${S(x)} por utilidades u horas extra en el año, el impuesto anual pasa a ${s(C.ejecutar('quinta', { sueldo: x, otros: x }).valor)}.`,
    extra: C.tabla({ titulo: 'Efecto de otros ingresos en el año', cab: ['Otros ingresos', 'Impuesto anual'], filas: [0, 1000, 3000, 5000, 10000].map((o) => [s(o), s(C.ejecutar('quinta', { sueldo: x, otros: o }).valor)]) }),
    faq: [
      [`¿Pago quinta categoría si gano ${S(x)}?`, r.valor ? `Sí. El impuesto anual estimado es ${s(r.valor)}, un ${C.num(r.valor / (x * 14.18) * 100, 2)}% de tus ingresos.` : `No. Tus ingresos anuales son ${s(x * 14.18)} y la deducción es ${s(7 * d.uit)}.`],
      ['¿Qué parte de mi sueldo paga impuesto?', r.neta ? `Al año, ${s(r.neta)}: lo que supera las 7 UIT.` : `Ninguna. Te faltarían ${s(7 * d.uit - x * 14.18)} al año para llegar al límite.`],
      ['¿Qué UIT se usa?', `La de ${d.uitAnio}, de ${s(d.uit)}. Cambia cada año por decreto supremo.`]],
  }));
  sueldos('onp-vs-afp', 'onp-afp', [['', '', {}]], (x, r) => ({
    grupo: 'ONP vs AFP por sueldo', etiqueta: `ONP vs AFP con ${S(x)}`,
    titulo: `ONP vs AFP con sueldo de ${S(x)}`, h1: `Descuento de ONP y AFP con un sueldo de ${S(x)}`,
    descripcion: `Con ${S(x)}, la ONP descuenta ${s(r.valor.onp)} y AFP Integra ${s(r.valor.afp)} al mes. Compara las cuatro AFP y tu sueldo restante.`,
    intro: `La diferencia mensual entre la ONP y AFP Integra es de ${s(Math.abs(r.valor.onp - r.valor.afp))}. De lo que descuenta la AFP, ${s(x * d.afpAporte / 100)} van a tu fondo.`,
    ejemplo: `En un año de 12 sueldos, aportarías ${s(r.valor.onp * 12)} a la ONP. En AFP, ${s(x * d.afpAporte / 100 * 12)} irían a tu fondo y ${s((r.valor.afp - x * d.afpAporte / 100) * 12)} a seguro y comisión.`,
    extra: C.tabla({ titulo: 'Tu fondo AFP después de aportar 12 meses al año', cab: ['Años', 'Aportes, sin rentabilidad'], filas: [1, 5, 10, 20].map((a) => [String(a), s(x * d.afpAporte / 100 * 12 * a)]) }),
    faq: [
      [`¿Cuánto me descuenta la ONP si gano ${S(x)}?`, `${s(r.valor.onp)} al mes, que es ${d.onp}% del sueldo.`],
      ['¿Cuánto me queda con cada sistema?', `Antes de quinta categoría, ${s(x - r.valor.onp)} con ONP y ${s(x - r.valor.afp)} con AFP Integra.`],
      ['¿El descuento menor es la mejor opción?', 'No necesariamente. La pensión depende de los años de aporte, el fondo acumulado y las reglas vigentes.']],
  }));

  for (const x of d.montosIgv) for (const modo of ['mas', 'incluido']) {
    const r = C.ejecutar('igv', { monto: x, modo });
    const mas = modo === 'mas';
    paginas.push({
      ruta: `igv/${x}-soles-${mas ? 'mas-igv' : 'igv-incluido'}/`, grupo: mas ? 'Montos más IGV' : 'Montos con IGV incluido', etiqueta: mas ? `${S(x)} más IGV` : `${S(x)} con IGV incluido`,
      titulo: mas ? `${S(x)} más IGV: total con ${d.igv}%` : `Quitar el IGV a ${S(x)}: valor sin impuesto`, h1: mas ? `¿Cuánto es ${S(x)} más IGV?` : `¿Cuánto es ${S(x)} sin IGV?`,
      descripcion: mas ? `${S(x)} más IGV son ${s(r.conIgv)}: ${s(r.igv)} de impuesto. Mira el cálculo y cómo cambia por cantidad.` : `${S(x)} con IGV incluido tienen un valor de venta de ${s(r.base)} y ${s(r.igv)} de impuesto. Mira la operación correcta.`,
      intro: r.frase, calc: 'igv', valores: { monto: x, modo }, formula: F.igv,
      ejemplo: mas ? `Si tu precio sin impuesto es ${s(x)}, en la factura cobras ${s(r.conIgv)}. De ese total, ${s(r.igv)} corresponden al impuesto.` : `Restar ${d.igv}% daría ${s(x * (1 - d.igv / 100))}, que es incorrecto. Lo correcto es dividir entre ${1 + d.igv / 100}: ${s(r.base)}.`,
      extra: C.tabla({ titulo: 'Por cantidad de unidades', cab: ['Unidades', 'Valor de venta', 'IGV', 'Total'], filas: [1, 2, 3, 5, 10].map((k) => [String(k), s(r.base * k), s(r.igv * k), s(r.conIgv * k)]) }),
      faq: [
        [mas ? `¿Cuánto es el IGV de ${S(x)}?` : `¿Cuánto IGV hay en ${S(x)}?`, `${s(r.igv)}.`],
        [mas ? `¿Y si ${S(x)} ya incluía el IGV?` : `¿Y si ${S(x)} no incluía el IGV?`, mas ? `El valor de venta sería ${s(x / (1 + d.igv / 100))}.` : `El total a cobrar sería ${s(x * (1 + d.igv / 100))}.`],
        ['¿Todos los negocios usan 18%?', 'No. Hay operaciones exoneradas y una tasa especial para ciertos restaurantes, hoteles y alojamientos MYPE.']],
      prefiere: ['igv/', `igv/${x}-soles-${mas ? 'igv-incluido' : 'mas-igv'}/`],
    });
  }
  return { id: 'laboral', nombre: 'Laboral y tributos', actualizado: d.actualizado, scripts: ['laboral'], resumen: 'Liquidación, CTS, gratificación, vacaciones, quinta categoría, IGV y pensiones en Perú.', paginas };
};
