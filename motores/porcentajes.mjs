export default ({ Calc: C, datos }) => {
  const d = datos.porcentajes;
  const n = C.corto;
  const s = (x) => C.dinero(x);
  const F = {
    porcentaje: ['resultado = cantidad × porcentaje ÷ 100'],
    descuento: ['ahorro = precio × descuento ÷ 100', 'precio final = precio − ahorro'],
    aumento: ['aumento = sueldo × porcentaje ÷ 100', 'nuevo sueldo = sueldo + aumento'],
    'regla-de-tres': ['directa: X = B × C ÷ A', 'inversa: X = A × B ÷ C'],
    prestamo: ['cuota = monto × i ÷ (1 − (1 + i)^−cuotas)', 'i = (1 + TEA)^(1 ÷ 12) − 1'],
  };
  const P = [];
  const U = [];
  const base = (lista, ruta, grupo, etiqueta, titulo, descripcion, intro, calc, faq) => lista.push({ ruta: `${ruta}/`, grupo, etiqueta, titulo, h1: titulo, descripcion, intro, calc, valores: {}, formula: F[calc], ejemplo: C.ejecutar(calc).frase, faq });

  base(P, 'porcentajes/calcular-porcentaje', 'Calculadoras de porcentajes', 'Calcular un porcentaje', 'Calculadora de porcentajes', 'Calcula el porcentaje de cualquier cantidad y el resultado de sumarlo o restarlo.', 'Escribe un porcentaje y una cantidad.', 'porcentaje', [
    ['¿Cómo saco un porcentaje sin calculadora?', 'Halla el 10% moviendo un decimal y combínalo: 15% es 10% más la mitad de ese valor.'],
    ['¿Cómo sé qué porcentaje es una cantidad de otra?', 'Divide la parte entre el total y multiplica por 100.'],
    ['¿Subir 10% y bajar 10% da lo mismo?', 'No. 100 sube a 110 y luego baja a 99, porque el segundo 10% se calcula sobre 110.']]);
  base(P, 'porcentajes/calcular-descuento', 'Calculadoras de porcentajes', 'Calcular un descuento', 'Calculadora de descuentos', 'Calcula el precio final y el ahorro con cualquier porcentaje de descuento.', 'Escribe el precio original y el descuento.', 'descuento', [
    ['¿Dos descuentos se suman?', 'No. 20% más 10% adicional equivale a 28%, porque el segundo se aplica al precio ya rebajado.'],
    ['¿Cómo hallo el precio original?', 'Divide el precio final entre 1 menos el descuento. Con 20%, divide entre 0.80.'],
    ['¿El descuento incluye IGV?', 'En tiendas, el precio al público normalmente ya incluye IGV y el descuento se aplica a ese precio.']]);
  base(U, 'utilidades/aumento-de-sueldo', 'Calculadoras útiles', 'Aumento de sueldo', 'Calculadora de aumento de sueldo', 'Calcula tu nuevo sueldo y la diferencia anual con cualquier porcentaje de aumento.', 'Escribe tu sueldo y el porcentaje de aumento.', 'aumento', [
    ['¿El aumento es sobre el bruto?', 'Normalmente sí. El neto sube algo menos por los descuentos.'],
    ['¿Cómo sé si le gano a la inflación?', 'Compara tu porcentaje de aumento con la inflación del mismo periodo.'],
    ['¿Afecta mi CTS y gratificación?', 'Sí. Ambas se calculan con tu remuneración, así que también aumentan.']]);
  base(U, 'utilidades/prestamo', 'Calculadoras útiles', 'Cuota de préstamo', 'Calculadora de cuotas de préstamo', 'Calcula la cuota mensual, el total pagado y los intereses de un préstamo según su TEA y plazo.', 'Escribe el monto, el plazo y la TEA que te ofrecen.', 'prestamo', [
    ['¿Qué diferencia hay entre TEA y TCEA?', 'La TEA solo mide intereses. La TCEA agrega seguros y comisiones, y es la que conviene comparar.'],
    ['¿Conviene un plazo largo?', 'La cuota baja, pero pagas más intereses en total.'],
    ['¿Puedo pagar antes?', 'En general puedes prepagar y reducir intereses. Revisa las condiciones de tu contrato.']]);
  base(U, 'utilidades/regla-de-tres', 'Calculadoras útiles', 'Regla de tres', 'Calculadora de regla de tres', 'Resuelve una regla de tres directa o inversa y revisa la operación paso a paso.', 'Escribe los tres valores que conoces.', 'regla-de-tres', [
    ['¿Cuándo es directa?', 'Cuando ambas cantidades suben o bajan juntas, como kilos y precio.'],
    ['¿Cuándo es inversa?', 'Cuando una sube y la otra baja, como trabajadores y días de trabajo.'],
    ['¿Puedo usar decimales?', 'Sí. Escríbelos con punto, por ejemplo 2.5.']]);

  for (const p of d.porcentajes) for (const q of d.cantidades) {
    const v = q * p / 100;
    P.push({
      ruta: `porcentajes/${p}-por-ciento-de-${q}/`, grupo: `${p}% de una cantidad`, etiqueta: `${p}% de ${n(q)}`,
      titulo: `¿Cuánto es el ${p}% de ${n(q)}?`, h1: `¿Cuánto es el ${p}% de ${n(q)}?`,
      descripcion: `El ${p}% de ${n(q)} es ${n(v)}. Si lo sumas obtienes ${n(q + v)} y si lo restas, ${n(q - v)}. Revisa la operación y otros valores.`,
      intro: `El ${p}% de ${n(q)} es ${n(v)}.`, calc: 'porcentaje', valores: { porcentaje: p, cantidad: q }, formula: F.porcentaje,
      ejemplo: `Un producto cuesta S/ ${n(q)}. Con ${p}% de descuento ahorras ${s(v)} y pagas ${s(q - v)}. Con un recargo de ${p}% pagarías ${s(q + v)}.`,
      extra: C.tabla({ titulo: `El ${p}% de cantidades cercanas`, cab: ['Cantidad', `${p}%`], filas: [0.5, 0.8, 0.9, 1, 1.1, 1.2, 1.5, 2].map((k) => [n(q * k), n(q * k * p / 100)]) }),
      faq: [
        [`¿Cuánto queda si resto ${p}% a ${n(q)}?`, `Quedan ${n(q - v)}.`],
        [`¿De qué número es ${n(q)} el ${p}%?`, `De ${n(q * 100 / p)}, porque ${n(q)} × 100 ÷ ${p} da ese valor.`],
        ['¿Cómo lo calculo mentalmente?', `El 1% de ${n(q)} es ${n(q / 100)}. Multiplícalo por ${p} para obtener ${n(v)}.`]],
      prefiere: ['porcentajes/calcular-porcentaje/', ...(d.descuentos.includes(p) ? [`porcentajes/calcular-descuento-${p}-por-ciento/`] : [])],
    });
  }
  for (const p of d.descuentos) P.push({
    ruta: `porcentajes/calcular-descuento-${p}-por-ciento/`, grupo: 'Descuentos por porcentaje', etiqueta: `Descuento de ${p}%`,
    titulo: `Calcular descuento de ${p}%: tabla de precios`, h1: `Calcular un descuento de ${p}%`,
    descripcion: `Con ${p}% de descuento, S/ 100 bajan a ${s(100 - p)}. Calcula cualquier precio y compáralo con un segundo descuento.`,
    intro: `Pagas el ${100 - p}% del precio: multiplica por ${(100 - p) / 100} para obtener el precio final.`, calc: 'descuento', valores: { precio: 100, porcentaje: p }, formula: F.descuento,
    ejemplo: `Unas zapatillas de S/ 250 con ${p}% de descuento cuestan ${s(250 * (1 - p / 100))}. Ahorras ${s(2.5 * p)}.`,
    extra: C.tabla({ titulo: `${p}% más un segundo descuento`, cab: ['Segundo descuento', 'Descuento real', 'S/ 100 quedan en'], filas: [5, 10, 15, 20].map((k) => { const f = (1 - p / 100) * (1 - k / 100); return [`${k}%`, `${n((1 - f) * 100)}%`, s(100 * f)]; }) }),
    faq: [
      [`¿Cómo calculo ${p}% de descuento?`, `Multiplica el precio por ${(100 - p) / 100}.`],
      ['¿Cómo recupero el precio original?', `Divide el precio rebajado entre ${(100 - p) / 100}. Si pagaste S/ 100, costaba ${s(10000 / (100 - p))}.`],
      [`¿${p}% más 10% es ${p + 10}%?`, `No. Equivale a ${n((1 - (1 - p / 100) * 0.9) * 100)}%, porque el segundo se aplica al precio rebajado.`]],
    prefiere: ['porcentajes/calcular-descuento/'],
  });
  for (const p of d.aumentos) U.push({
    ruta: `utilidades/aumento-de-sueldo-${p}-por-ciento/`, grupo: 'Aumentos de sueldo', etiqueta: `Aumento de sueldo de ${p}%`,
    titulo: `Aumento de sueldo de ${p}%: cuánto ganarás`, h1: `Cuánto es un aumento de sueldo de ${p}%`,
    descripcion: `Un aumento de ${p}% sube un sueldo de S/ 2,000 a ${s(2000 * (1 + p / 100))}. Mira la tabla y el efecto de la inflación.`,
    intro: `Multiplica tu sueldo por ${1 + p / 100}. Con S/ 2,000 pasas a ${s(2000 * (1 + p / 100))}.`, calc: 'aumento', valores: { sueldo: 2000, porcentaje: p }, formula: F.aumento,
    ejemplo: `Con S/ 3,000 y un aumento de ${p}%, ganas ${s(30 * p)} más al mes. En un año de 12 sueldos y 2 gratificaciones son ${s(30 * p * 14)} adicionales.`,
    extra: C.tabla({ titulo: 'Aumento real según la inflación', cab: ['Inflación', 'Aumento real'], filas: [1, 2, 3, 4, 6].map((k) => [`${k}%`, `${C.num(((1 + p / 100) / (1 + k / 100) - 1) * 100, 2)}%`]) }),
    faq: [
      [`¿Un aumento de ${p}% supera la inflación?`, `Con 3% de inflación, tu poder de compra ${p > 3 ? 'sube' : p === 3 ? 'queda igual' : 'baja'}${p === 3 ? '' : ` ${C.num(Math.abs((1 + p / 100) / 1.03 - 1) * 100, 2)}%`}.`],
      ['¿Cuánto sube mi sueldo por cada S/ 1,000?', `${s(10 * p)}.`],
      ['¿El aumento llega completo al neto?', 'No. También aumentan los descuentos de AFP u ONP y, si corresponde, quinta categoría.']],
    prefiere: ['utilidades/aumento-de-sueldo/'],
  });
  for (const x of d.prestamos.montos) for (const m of d.prestamos.meses) {
    const r = C.ejecutar('prestamo', { monto: x, meses: m });
    U.push({
      ruta: `utilidades/prestamo-${x}-soles-${m}-meses/`, grupo: 'Préstamos por monto y plazo', etiqueta: `Préstamo de S/ ${n(x)} a ${m} meses`,
      titulo: `Préstamo de S/ ${n(x)} a ${m} meses: cuota`, h1: `Cuota de un préstamo de S/ ${n(x)} a ${m} meses`,
      descripcion: `Con TEA de 30%, S/ ${n(x)} a ${m} meses tienen una cuota de ${s(r.valor)} y ${s(r.valor * m - x)} de intereses. Compara tasas y plazos.`,
      intro: `Con una TEA de 30%, la cuota es ${s(r.valor)} y en total pagas ${s(r.valor * m)}. Cambia la tasa por la que te ofrecen.`, calc: 'prestamo', valores: { monto: x, meses: m }, formula: F.prestamo,
      ejemplo: `Si consigues una TEA de 20% en lugar de 30%, la cuota baja a ${s(C.ejecutar('prestamo', { monto: x, meses: m, tasa: 20 }).valor)} y ahorras ${s((r.valor - C.ejecutar('prestamo', { monto: x, meses: m, tasa: 20 }).valor) * m)} en total.`,
      extra: C.tabla({ titulo: `S/ ${n(x)} con TEA de 30% en otros plazos`, cab: ['Cuotas', 'Cuota mensual', 'Intereses'], filas: d.prestamos.meses.map((k) => { const v = C.ejecutar('prestamo', { monto: x, meses: k }).valor; return [String(k), s(v), s(v * k - x)]; }) }),
      faq: [
        ['¿Cuánto pago de intereses?', `Con TEA de 30%, ${s(r.valor * m - x)}: un ${n((r.valor * m / x - 1) * 100)}% del monto.`],
        ['¿Qué ingreso necesito para esta cuota?', `Si destinas hasta 30% de tu ingreso neto a deudas, cerca de ${s(r.valor / 0.3)} al mes.`],
        ['¿La cuota incluye seguros?', 'No. El seguro de desgravamen y las comisiones se suman. Revisa la TCEA.']],
      prefiere: ['utilidades/prestamo/'],
    });
  }
  const comun = { actualizado: d.actualizado, scripts: ['porcentajes'] };
  return [
    { id: 'porcentajes', nombre: 'Porcentajes', resumen: 'Porcentajes de una cantidad y precios con descuento.', paginas: P, ...comun },
    { id: 'utilidades', nombre: 'Utilidades', resumen: 'Préstamos, aumentos de sueldo y regla de tres.', paginas: U, ...comun },
  ];
};
