export default ({ Calc: C, datos }) => {
  const d = datos.inversiones;
  const t = datos.tasas.tasas;
  const NOMBRE = { PEN: 'soles', USD: 'dólares', EUR: 'euros' };
  const SLUG = { PEN: 'soles', USD: 'dolares', EUR: 'euros' };
  const paginas = [];
  const fComp = ['saldo final = monto inicial × (1 + tasa anual)^años', 'con aportes: + aporte × ((1 + i)^meses − 1) ÷ i, donde i es la tasa mensual'];
  const fPlazo = ['interés = capital × ((1 + TREA)^(días ÷ 360) − 1)'];
  const fMeta = ['sin interés: ahorro mensual = meta ÷ meses', 'con interés: ahorro mensual = meta × i ÷ ((1 + i)^meses − 1)'];
  const fInfl = ['costo futuro = monto × (1 + inflación)^años', 'poder de compra = monto ÷ (1 + inflación)^años'];
  const f503020 = ['necesidades = ingreso × 50%', 'gustos = ingreso × 30%', 'ahorro o deudas = ingreso × 20%'];
  const riesgo = ['¿Esta rentabilidad está garantizada?', 'No. La tasa es un supuesto. Un depósito fija su tasa en el contrato, mientras que las inversiones pueden perder valor.'];
  const equivalencia = (monto, m) => (m === 'PEN' ? ['USD', 'EUR'] : ['PEN', m === 'USD' ? 'EUR' : 'USD']).map((k) => `${C.dinero(monto * t[k] / t[m], k)}`).join(' o ');

  const base = (ruta, etiqueta, titulo, descripcion, intro, calc, formula, faq) => paginas.push({ ruta: `inversiones/${ruta}/`, grupo: 'Calculadoras de ahorro e inversión', etiqueta, titulo, h1: titulo, descripcion, intro, calc, valores: {}, formula, ejemplo: C.ejecutar(calc).frase, faq });
  base('interes-compuesto', 'Interés compuesto', 'Calculadora de interés compuesto', 'Calcula el crecimiento de tu dinero con interés compuesto y aportes mensuales, con tabla año por año y gráfico.', 'Escribe un monto, una tasa y un plazo para ver el crecimiento año por año.', 'interes-compuesto', fComp, [
    ['¿Qué es el interés compuesto?', 'Es ganar intereses también sobre los intereses anteriores, no solo sobre el monto inicial.'],
    ['¿Qué tasa debo poner?', 'En un depósito, la TREA de la entidad. En otras inversiones, un supuesto prudente.'], riesgo]);
  base('plazo-fijo', 'Rentabilidad de plazo fijo', 'Calculadora de depósito a plazo fijo', 'Calcula cuánto interés gana un depósito a plazo fijo según su monto, TREA y plazo en días.', 'Usa la TREA que ofrece tu banco, caja o financiera.', 'plazo-fijo', fPlazo, [
    ['¿Qué es la TREA?', 'La tasa de rendimiento efectivo anual. Descuenta comisiones y gastos, por eso sirve para comparar.'],
    ['¿Qué pasa si retiro antes?', 'Normalmente la entidad paga una tasa mucho menor. Revisa el contrato.'],
    ['¿Mi depósito está protegido?', 'En Perú, el Fondo de Seguro de Depósitos cubre hasta un monto máximo por persona y entidad miembro. Consulta el tope vigente.']]);
  base('meta-ahorro', 'Ahorro mensual para una meta', 'Calculadora de ahorro para una meta', 'Calcula cuánto debes ahorrar al mes para alcanzar una meta en el plazo que elijas, con o sin intereses.', 'Escribe tu meta y el plazo para conocer el ahorro mensual.', 'meta-ahorro', fMeta, [
    ['¿Conviene incluir intereses?', 'Solo si el dinero estará en una cuenta que los pague. Si no, deja la tasa en 0.'],
    ['¿Y si un mes no puedo ahorrar?', 'Divide lo que falta entre los meses restantes para actualizar tu cuota.'],
    ['¿Cuánto debería ahorrar al mes?', 'Depende de tus gastos. La regla 50/30/20 sugiere 20% del ingreso neto.']]);
  base('regla-50-30-20', 'Regla 50/30/20', 'Calculadora de la regla 50/30/20', 'Reparte tu ingreso neto entre necesidades, gustos y ahorro con la regla 50/30/20.', 'Escribe tu ingreso neto mensual para repartirlo.', 'regla-50-30-20', f503020, [
    ['¿Se usa el sueldo bruto o neto?', 'El neto: lo que recibes después de descuentos.'],
    ['¿Dónde van las deudas?', 'La cuota mínima cuenta como necesidad. Los pagos adicionales entran en el 20%.'],
    ['¿Sirve para ingresos bajos?', 'Puede ser difícil. Empieza con un porcentaje de ahorro que puedas sostener.']]);
  base('inflacion', 'Efecto de la inflación', 'Calculadora de inflación y poder de compra', 'Calcula cuánto costará algo en el futuro y cuánto poder de compra pierde tu dinero con la inflación.', 'Escribe un monto y una inflación supuesta.', 'inflacion', fInfl, [
    ['¿Qué inflación uso?', 'La meta del Banco Central de Reserva del Perú va de 1% a 3% anual. Prueba también con valores mayores.'],
    ['¿Qué es el poder de compra?', 'La cantidad de bienes que puedes comprar con el mismo dinero.'],
    ['¿Cómo protejo mis ahorros?', 'Necesitas una rentabilidad mayor que la inflación, y eso suele implicar más riesgo o plazo.']]);

  for (const m of ['PEN', 'USD', 'EUR']) for (const x of d.montos) {
    const nombre = `${C.corto(x)} ${NOMBRE[m]}`;
    const saldo = (tt, a) => x * (1 + tt / 100) ** a;
    const r = C.ejecutar('interes-compuesto', { capital: x, moneda: m, tasa: 6, anios: 10 });
    paginas.push({
      ruta: `inversiones/interes-compuesto-${x}-${SLUG[m]}/`, grupo: `Interés compuesto en ${NOMBRE[m]}`, etiqueta: `Interés compuesto de ${nombre}`,
      titulo: `Interés compuesto de ${nombre}: tabla por año`, h1: `Interés compuesto con ${nombre}`,
      descripcion: `${nombre} al 6% anual llegan a ${C.dinero(r.valor, m)} en 10 años. Compara tasas de 3% a 10% y plazos de 5 a 30 años.`,
      intro: `Invertir ${nombre} al 6% anual durante 10 años daría ${C.dinero(r.valor, m)}. Hoy ese monto inicial equivale a ${equivalencia(x, m)}.`,
      calc: 'interes-compuesto', valores: { capital: x, moneda: m, tasa: 6, anios: 10 }, formula: fComp,
      ejemplo: `Si además aportas ${C.dinero(x / 10, m)} cada mes al 6% anual, en 10 años tendrías ${C.dinero(C.ejecutar('interes-compuesto', { capital: x, moneda: m, tasa: 6, anios: 10, aporte: x / 10 }).valor, m)}.`,
      extra: C.tabla({ titulo: `${nombre} según la tasa y el plazo`, cab: ['Tasa anual', '5 años', '10 años', '20 años', '30 años'], filas: [3, 5, 6, 8, 10].map((y) => [`${y}%`, ...[5, 10, 20, 30].map((a) => C.dinero(saldo(y, a), m))]) }),
      faq: [
        [`¿Cuánto ganan ${nombre} en un año?`, `Al 6% anual, ${C.dinero(x * 0.06, m)}. Al 3%, ${C.dinero(x * 0.03, m)}.`],
        ['¿Cuánto tarda en duplicarse?', `Al 6% anual, cerca de ${C.num(Math.log(2) / Math.log(1.06), 1)} años; llegarías a ${C.dinero(x * 2, m)}.`], riesgo],
      prefiere: ['inversiones/interes-compuesto/', `inversiones/cuanto-rinde-${x}-${SLUG[m]}-plazo-fijo/`],
    });
    const pf = (tt, dd) => C.ejecutar('plazo-fijo', { capital: x, moneda: m, tasa: tt, dias: dd }).valor;
    paginas.push({
      ruta: `inversiones/cuanto-rinde-${x}-${SLUG[m]}-plazo-fijo/`, grupo: `Plazo fijo en ${NOMBRE[m]}`, etiqueta: `Plazo fijo de ${nombre}`,
      titulo: `¿Cuánto rinden ${nombre} a plazo fijo?`, h1: `Cuánto rinden ${nombre} a plazo fijo`,
      descripcion: `${nombre} a 360 días con TREA de 5% ganan ${C.dinero(pf(5, 360), m)}. Compara TREA de 2% a 7% y plazos de 90 a 720 días.`,
      intro: `Con una TREA de 5%, ${nombre} ganan ${C.dinero(pf(5, 360), m)} en 360 días y ${C.dinero(pf(5, 180), m)} en 180 días.`,
      calc: 'plazo-fijo', valores: { capital: x, moneda: m, tasa: 5, dias: 360 }, formula: fPlazo,
      ejemplo: `Entre una TREA de 3% y otra de 6%, la diferencia por ${nombre} en 360 días es de ${C.dinero(pf(6, 360) - pf(3, 360), m)}.`,
      extra: C.tabla({ titulo: 'Rendimiento frente a la inflación, en 360 días', cab: ['Inflación supuesta', 'Interés con TREA de 5%', 'Ganancia real aproximada'], filas: [1, 2, 3, 4].map((i) => [`${i}%`, C.dinero(pf(5, 360), m), C.dinero(x * (1.05 / (1 + i / 100) - 1), m)]) }),
      faq: [
        [`¿Cuánto gano al mes con ${nombre}?`, `Con TREA de 5%, cerca de ${C.dinero(pf(5, 30), m)} cada 30 días.`],
        ['¿Qué TREA necesito para ganar más?', `Con 7% ganarías ${C.dinero(pf(7, 360), m)} en 360 días. Compara también la solidez de la entidad.`],
        ['¿Conviene un plazo más largo?', 'Suele pagar más, pero no podrás usar el dinero sin perder intereses.']],
      prefiere: ['inversiones/plazo-fijo/', `inversiones/interes-compuesto-${x}-${SLUG[m]}/`],
    });
  }

  for (const [m, e] of Object.entries(d.escenarios)) for (const x of e.montos) for (const y of e.tasas) for (const a of e.anios) {
    const r = C.ejecutar('interes-compuesto', { capital: x, moneda: m, tasa: y, anios: a });
    const nombre = `${C.corto(x)} ${NOMBRE[m]}`;
    const anios = C.plural(a, 'año', 'años');
    const real = r.valor / 1.03 ** a;
    paginas.push({
      ruta: `inversiones/${x}-${SLUG[m]}-al-${y}-por-ciento-${a}-${a === 1 ? 'ano' : 'anos'}/`, grupo: `${C.corto(x)} ${NOMBRE[m]} por tasa y plazo`, etiqueta: `${nombre} al ${y}% por ${anios}`,
      titulo: `${nombre} al ${y}% anual por ${anios}: resultado`, h1: `${nombre} al ${y}% anual durante ${anios}`,
      descripcion: `${nombre} al ${y}% anual por ${anios} llegan a ${C.dinero(r.valor, m)}, con ${C.dinero(r.valor - x, m)} de interés. Tabla año por año.`,
      intro: `El saldo final sería ${C.dinero(r.valor, m)}: ${C.dinero(r.valor - x, m)} más que al inicio.`,
      calc: 'interes-compuesto', valores: { capital: x, moneda: m, tasa: y, anios: a }, formula: fComp,
      ejemplo: `Con interés simple ganarías ${C.dinero(x * y / 100 * a, m)}. Con interés compuesto ganas ${C.dinero(r.valor - x, m)}${a > 1 ? `, ${C.dinero(r.valor - x - x * y / 100 * a, m)} más` : ', lo mismo, porque solo hay un periodo'}.`,
      extra: C.tabla({ titulo: 'Si la tasa fuera distinta', cab: ['Tasa anual', 'Saldo final', 'Interés'], filas: [y - 2, y - 1, y, y + 1, y + 2].map((k) => { const v = x * (1 + k / 100) ** a; return [`${k}%`, C.dinero(v, m), C.dinero(v - x, m)]; }) })
        + C.tabla({ titulo: 'Con aportes mensuales', cab: ['Aporte al mes', 'Saldo final'], filas: [50, 100, 200, 500].map((k) => [C.dinero(k, m), C.dinero(C.ejecutar('interes-compuesto', { capital: x, moneda: m, tasa: y, anios: a, aporte: k }).valor, m)]) }),
      faq: [
        [`¿Cuánto interés ganan ${nombre} al ${y}% en ${anios}?`, `${C.dinero(r.valor - x, m)}, un ${C.num((r.valor / x - 1) * 100, 1)}% del monto inicial.`],
        ['¿Cuánto valdría descontando la inflación?', `Con 3% de inflación anual, ${C.dinero(r.valor, m)} comprarían lo que hoy compran ${C.dinero(real, m)}.`], riesgo],
      prefiere: ['inversiones/interes-compuesto/', `inversiones/interes-compuesto-${x}-${SLUG[m]}/`],
    });
  }

  for (const m of ['PEN', 'USD']) for (const x of d.metas.montos) for (const n of d.metas.meses) {
    const v = C.ejecutar('meta-ahorro', { meta: x, moneda: m, meses: n }).valor;
    const nombre = `${C.corto(x)} ${NOMBRE[m]}`;
    paginas.push({
      ruta: `inversiones/ahorrar-${x}-${SLUG[m]}-en-${n}-meses/`, grupo: `Metas de ahorro en ${NOMBRE[m]}`, etiqueta: `Ahorrar ${nombre} en ${n} meses`,
      titulo: `Cómo ahorrar ${nombre} en ${n} meses`, h1: `Cómo ahorrar ${nombre} en ${n} meses`,
      descripcion: `Para juntar ${nombre} en ${n} meses guarda ${C.dinero(v, m)} al mes o ${C.dinero(x / (n / 12) / 52, m)} por semana. Compara otros plazos.`,
      intro: `Necesitas guardar ${C.dinero(v, m)} al mes. Si sigues la regla 50/30/20, corresponde a un ingreso neto de ${C.dinero(v * 5, m)}.`,
      calc: 'meta-ahorro', valores: { meta: x, moneda: m, meses: n }, formula: fMeta,
      ejemplo: `A mitad del plazo, en el mes ${n / 2}, deberías tener ${C.dinero(x / 2, m)}. Si para entonces solo juntaste ${C.dinero(x * 0.4, m)}, la cuota sube a ${C.dinero(x * 0.6 / (n / 2), m)}.`,
      extra: C.tabla({ titulo: 'Si ya tienes una parte', cab: ['Ya ahorrado', 'Falta', 'Cuota mensual'], filas: [0, 10, 25, 50].map((k) => [C.dinero(x * k / 100, m), C.dinero(x * (1 - k / 100), m), C.dinero(x * (1 - k / 100) / n, m)]) }),
      faq: [
        ['¿Cuánto debo guardar por semana?', `Cerca de ${C.dinero(v * 12 / 52, m)}.`],
        ['¿Y con tres meses más de plazo?', `La cuota baja a ${C.dinero(x / (n + 3), m)} al mes.`],
        ['¿Ayuda ponerlo en una cuenta con intereses?', `Al 5% anual la cuota sería ${C.dinero(C.ejecutar('meta-ahorro', { meta: x, moneda: m, meses: n, tasa: 5 }).valor, m)}. En plazos cortos la diferencia es pequeña.`]],
      prefiere: ['inversiones/meta-ahorro/'],
    });
  }

  for (const x of d.ingresos) paginas.push({
    ruta: `inversiones/regla-50-30-20-${x}-soles/`, grupo: 'Regla 50/30/20 por ingreso', etiqueta: `Regla 50/30/20 con S/ ${C.corto(x)}`,
    titulo: `Regla 50/30/20 con S/ ${C.corto(x)} al mes`, h1: `Regla 50/30/20 con un ingreso de S/ ${C.corto(x)}`,
    descripcion: `Con S/ ${C.corto(x)} al mes: ${C.dinero(x * 0.5)} para necesidades, ${C.dinero(x * 0.3)} para gustos y ${C.dinero(x * 0.2)} para ahorro.`,
    intro: `La regla deja ${C.dinero(x * 0.2)} al mes para ahorrar o pagar deudas, ${C.dinero(x * 2.4)} al año.`,
    calc: 'regla-50-30-20', valores: { ingreso: x }, formula: f503020,
    ejemplo: `Si tu alquiler cuesta ${C.dinero(x * 0.3)}, te quedan ${C.dinero(x * 0.2)} del 50% para comida, transporte y servicios.`,
    extra: C.tabla({ titulo: 'Otras formas de repartirlo', cab: ['Reparto', 'Necesidades', 'Gustos', 'Ahorro'], filas: [[50, 30, 20], [60, 20, 20], [70, 20, 10], [80, 10, 10]].map((r) => [r.join('/'), ...r.map((k) => C.dinero(x * k / 100))]) }),
    faq: [
      [`¿Cuánto debo ahorrar si gano S/ ${C.corto(x)}?`, `La regla sugiere ${C.dinero(x * 0.2)} al mes. Con 10% serían ${C.dinero(x * 0.1)}.`],
      ['¿Cuánto debería ser mi fondo de emergencia?', `Tres meses de necesidades serían ${C.dinero(x * 1.5)}; seis meses, ${C.dinero(x * 3)}.`],
      ['¿Este ingreso es bruto o neto?', 'Neto: lo que recibes después de AFP u ONP e impuestos.']],
    prefiere: ['inversiones/regla-50-30-20/', 'inversiones/meta-ahorro/'],
  });

  for (const x of d.inflacion.montos) for (const a of d.inflacion.anios) {
    const r = C.ejecutar('inflacion', { monto: x, anios: a });
    paginas.push({
      ruta: `inversiones/inflacion-${x}-soles-${a}-anos/`, grupo: 'Inflación por monto y plazo', etiqueta: `S/ ${C.corto(x)} con inflación en ${a} años`,
      titulo: `S/ ${C.corto(x)} en ${a} años con inflación: cuánto valen`, h1: `Cuánto valdrán S/ ${C.corto(x)} en ${a} años`,
      descripcion: `Con 3% de inflación, S/ ${C.corto(x)} guardados ${a} años comprarán como ${C.dinero(r.poder)} de hoy. Compara de 1% a 8%.`,
      intro: `Si guardas S/ ${C.corto(x)} sin intereses y la inflación es de 3% anual, en ${a} años comprarán lo mismo que ${C.dinero(r.poder)} de hoy.`,
      calc: 'inflacion', valores: { monto: x, anios: a }, formula: fInfl,
      ejemplo: `Para conservar el poder de compra de S/ ${C.corto(x)} durante ${a} años, el dinero tendría que crecer hasta ${C.dinero(r.valor)}. Eso exige un rendimiento de 3% anual.`,
      extra: C.tabla({ titulo: 'Dinero guardado o en depósito, a precios de hoy', cab: ['Rendimiento anual', 'Valor real final'], filas: [0, 2, 3, 5, 7].map((k) => [`${k}%`, C.dinero(x * ((1 + k / 100) / 1.03) ** a)]) }),
      faq: [
        [`¿Cuánto poder de compra se pierde en ${a} años?`, `Con 3% anual, ${C.num((1 - r.poder / x) * 100, 1)}%: ${C.dinero(x - r.poder)} de cada S/ ${C.corto(x)}.`],
        ['¿Y si la inflación es de 2%?', `El poder de compra sería de ${C.dinero(x / 1.02 ** a)}.`],
        ['¿Se puede saber la inflación futura?', 'No. Por eso conviene comparar varios escenarios.']],
      prefiere: ['inversiones/inflacion/', 'inversiones/interes-compuesto/'],
    });
  }
  return { id: 'inversiones', nombre: 'Inversiones', actualizado: d.actualizado, scripts: ['inversiones'], resumen: 'Interés compuesto, plazo fijo, metas de ahorro, presupuesto e inflación.', paginas };
};
