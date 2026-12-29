const pasos = ([desde, hasta, paso = 1]) => Array.from({ length: Math.floor((hasta - desde) / paso) + 1 }, (_, i) => desde + i * paso);

export default ({ Calc: C, datos }) => {
  const S = C.salud;
  const d = datos.salud;
  const n1 = (n) => C.num(n, 1);
  const n2 = (n) => C.num(n, 2);
  const paginas = [];
  const fIMC = ['IMC = peso en kg ÷ (altura en metros)²'];
  const fIdeal = ['límite inferior = 18.5 × (altura en metros)²', 'límite superior = 25 × (altura en metros)²'];
  const fCal = ['mujer: 10 × peso + 6.25 × altura − 5 × edad − 161', 'hombre: 10 × peso + 6.25 × altura − 5 × edad + 5', 'gasto diario = metabolismo basal × factor de actividad'];
  const fAgua = ['agua diaria = peso en kg × 30 a 35 ml'];
  const consulta = ['¿El IMC sirve para todas las personas?', 'No. Puede fallar en deportistas, adultos mayores y embarazadas, y en menores de 18 años se usan otras tablas. Para una evaluación, consulta a un profesional de salud.'];

  const base = (ruta, etiqueta, titulo, descripcion, intro, calc, formula, faq) => paginas.push({
    ruta: `salud/${ruta}/`, grupo: 'Calculadoras de salud', etiqueta, titulo, h1: titulo.split(':')[0], descripcion, intro, calc, valores: {}, formula,
    ejemplo: C.ejecutar(calc).frase, faq,
  });
  base('imc', 'Calculadora de IMC', 'Calculadora de IMC: índice de masa corporal', 'Calcula tu índice de masa corporal y mira la clasificación de la OMS con los pesos que corresponden a tu altura.', 'Escribe tu peso y altura para conocer tu IMC y su clasificación.', 'imc', fIMC, [
    ['¿Qué IMC se considera normal?', 'La OMS considera normal un IMC de 18.5 a 24.9 en personas adultas.'],
    ['¿Desde qué IMC hay obesidad?', 'Desde 30. Entre 25 y 29.9 se clasifica como sobrepeso.'], consulta]);
  base('calorias', 'Calorías y metabolismo basal', 'Calculadora de calorías y metabolismo basal', 'Estima tu metabolismo basal y las calorías que gastas al día con la fórmula de Mifflin-St Jeor.', 'Estima cuántas calorías gastas al día según tu cuerpo y actividad.', 'calorias', fCal, [
    ['¿Qué es el metabolismo basal?', 'Es la energía que tu cuerpo usa en reposo para funciones como respirar y mantener la temperatura.'],
    ['¿Qué fórmula se usa?', 'Mifflin-St Jeor, publicada en 1990 y basada en 498 personas de 19 a 78 años.'],
    ['¿Es un plan de alimentación?', 'No. Es una estimación del gasto. Para una dieta, consulta a un nutricionista.']]);
  base('peso-ideal', 'Peso ideal por altura', 'Calculadora de peso ideal según tu altura', 'Conoce el rango de peso saludable para tu altura según el IMC de la OMS y compáralo con la fórmula de Devine.', 'Escribe tu altura para ver un rango de peso, no una cifra única.', 'peso-ideal', fIdeal, [
    ['¿Existe un peso ideal exacto?', 'No. Hay un rango amplio en el que el IMC se considera normal.'],
    ['¿Qué es la fórmula de Devine?', 'Una estimación creada para calcular dosis de medicamentos. Se usa como referencia, no como meta.'], consulta]);
  base('agua', 'Agua diaria según tu peso', 'Calculadora de agua diaria según tu peso', 'Calcula una cantidad orientativa de agua al día según tu peso, en litros y en vasos de 250 ml.', 'Escribe tu peso para obtener una cantidad orientativa.', 'agua', fAgua, [
    ['¿Tengo que tomar 8 vasos al día?', 'No es una regla exacta. La necesidad cambia con el peso, el clima y la actividad.'],
    ['¿Cuenta el agua de los alimentos?', 'Sí. Frutas, verduras, sopas e infusiones también aportan agua.'],
    ['¿Se puede tomar demasiada agua?', 'Sí. Beber cantidades muy grandes en poco tiempo es peligroso.']]);

  for (const sexo of ['mujer', 'hombre']) for (const a of pasos(d.alturas[sexo])) {
    const [min, max] = S.rango(a);
    const medio = Math.round((min + max) / 2);
    const dev = S.devine(a, sexo);
    const desde = Math.ceil(min / 5) * 5 - 5;
    paginas.push({
      ruta: `salud/imc-${sexo}-${a}-cm/`, grupo: `IMC de ${sexo} por altura`, etiqueta: `IMC ${sexo} de ${a} cm`,
      titulo: `IMC de ${sexo === 'mujer' ? 'una mujer' : 'un hombre'} de ${a} cm: tabla de pesos`, h1: `IMC para ${sexo === 'mujer' ? 'una mujer' : 'un hombre'} de ${a} cm`,
      descripcion: `Para ${sexo === 'mujer' ? 'una mujer' : 'un hombre'} de ${a} cm, el IMC normal va de ${n1(min)} a ${n1(max)} kg. Tabla de pesos, clasificación OMS y metabolismo basal por edad.`,
      intro: `Con ${a} cm de altura, un IMC normal corresponde a un peso de ${n1(min)} a ${n1(max)} kg. La clasificación de la OMS es igual para ambos sexos; el metabolismo basal sí cambia.`,
      calc: 'imc', valores: { peso: medio, altura: a }, formula: fIMC,
      ejemplo: `${sexo === 'mujer' ? 'Una mujer' : 'Un hombre'} de ${a} cm que pesa ${medio + 12} kg tiene un IMC de ${n2(S.imc(medio + 12, a))}, clasificado como ${S.clase(S.imc(medio + 12, a)).toLowerCase()}. Con ${medio} kg, su IMC sería ${n2(S.imc(medio, a))}.`,
      extra: C.tabla({ titulo: `IMC con ${a} cm según el peso`, cab: ['Peso', 'IMC', 'Clasificación'], filas: Array.from({ length: 9 }, (_, i) => desde + i * 5).map((p) => [`${p} kg`, n2(S.imc(p, a)), S.clase(S.imc(p, a))]) })
        + C.tabla({ titulo: `Metabolismo basal de ${sexo === 'mujer' ? 'una mujer' : 'un hombre'} de ${a} cm y ${medio} kg`, cab: ['Edad', 'Calorías en reposo'], filas: [20, 30, 40, 50, 60, 70].map((e) => [`${e} años`, `${C.num(S.basal(sexo, medio, a, e), 0)} kcal`]) }),
      faq: [
        [`¿Cuánto debe pesar ${sexo === 'mujer' ? 'una mujer' : 'un hombre'} de ${a} cm?`, `Según el IMC, entre ${n1(min)} y ${n1(max)} kg.${dev ? ` La fórmula de Devine da ${n1(dev)} kg como referencia.` : ''}`],
        [`¿Desde qué peso hay sobrepeso con ${a} cm?`, `Desde ${n1(25 * (a / 100) ** 2)} kg, que equivale a un IMC de 25. La obesidad empieza en ${n1(30 * (a / 100) ** 2)} kg.`], consulta],
      prefiere: ['salud/imc/', ...(a >= d.pesoIdeal[0] && a <= d.pesoIdeal[1] ? [`salud/peso-ideal-${a}-cm/`] : [])],
    });
  }

  for (const a of pasos(d.pesoIdeal)) {
    const [min, max] = S.rango(a);
    const m2 = (a / 100) ** 2;
    paginas.push({
      ruta: `salud/peso-ideal-${a}-cm/`, grupo: 'Peso ideal por altura', etiqueta: `Peso ideal para ${a} cm`,
      titulo: `Peso ideal para ${a} cm de altura: hombre y mujer`, h1: `Peso ideal para ${a} cm de altura`,
      descripcion: `Con ${a} cm, el peso saludable va de ${n1(min)} a ${n1(max)} kg según la OMS. Revisa el peso para cada IMC y la fórmula de Devine.`,
      intro: `El peso saludable para ${a} cm está entre ${n1(min)} y ${n1(max)} kg. Es un margen de ${n1(max - min)} kg.`,
      calc: 'peso-ideal', valores: { altura: a }, formula: fIdeal,
      ejemplo: `Una persona de ${a} cm que pesa ${Math.round(max + 8)} kg está ${n1(Math.round(max + 8) - max)} kg por encima del rango normal. Una de ${Math.round((min + max) / 2)} kg está dentro.`,
      extra: C.tabla({ titulo: `Peso para cada IMC con ${a} cm`, cab: ['IMC', 'Peso'], filas: [18.5, 20, 21, 22, 23, 24, 25, 27, 30].map((i) => [String(i), S.kg(i * m2)]) }),
      faq: [
        [`¿Cuál es el peso normal para ${a} cm?`, `De ${n1(min)} a ${n1(max)} kg en personas adultas, que equivale a un IMC desde 18.5 y menor de 25.`],
        [`¿Es distinto para hombres y mujeres de ${a} cm?`, S.devine(a, 'mujer') ? `El rango por IMC es el mismo. La fórmula de Devine da ${n1(S.devine(a, 'mujer'))} kg para mujer y ${n1(S.devine(a, 'hombre'))} kg para hombre.` : 'El rango por IMC es el mismo. La fórmula de Devine no está definida para alturas menores de 152.4 cm.'],
        ['¿Debo llegar al centro del rango?', 'No es necesario. Cualquier peso del rango se considera normal, y tu contextura también cuenta.']],
      prefiere: ['salud/peso-ideal/', ...['mujer', 'hombre'].filter((s) => a >= d.alturas[s][0] && a <= d.alturas[s][1]).map((s) => `salud/imc-${s}-${a}-cm/`)],
    });
  }

  const c = d.combinaciones;
  for (const a of pasos(c.alturas)) for (const p of pasos(c.pesos)) {
    const v = S.imc(p, a);
    if (v < c.imcMinimo || v > c.imcMaximo) continue;
    const [min, max] = S.rango(a);
    const dif = p < min ? `${n1(min - p)} kg por debajo del rango normal` : p - max > 0.05 ? `${n1(p - max)} kg por encima del rango normal` : p >= max ? 'en el límite donde empieza el sobrepeso' : 'dentro del rango normal';
    paginas.push({
      ruta: `salud/imc-${p}-kg-${a}-cm/`, grupo: `IMC con ${a} cm`, etiqueta: `IMC de ${p} kg y ${a} cm`,
      titulo: `IMC de ${p} kg y ${a} cm: ${n2(v)}, ${S.clase(v).toLowerCase()}`, h1: `IMC con ${p} kg y ${a} cm`,
      descripcion: `Una persona de ${p} kg y ${a} cm tiene un IMC de ${n2(v)} (${S.clase(v).toLowerCase()}). El rango normal para esa altura es de ${n1(min)} a ${n1(max)} kg.`,
      intro: `El IMC es ${n2(v)}, clasificado como ${S.clase(v).toLowerCase()}. El peso está ${dif} para ${a} cm.`,
      calc: 'imc', valores: { peso: p, altura: a }, formula: fIMC,
      ejemplo: `${p} kg ÷ (${a / 100} × ${a / 100}) = ${n2(v)}. Con 3 kg menos el IMC sería ${n2(S.imc(p - 3, a))}; con 3 kg más, ${n2(S.imc(p + 3, a))}.`,
      extra: C.tabla({ titulo: `${p} kg con otras alturas`, cab: ['Altura', 'IMC', 'Clasificación'], filas: [-10, -5, 0, 5, 10].map((k) => [`${a + k} cm`, n2(S.imc(p, a + k)), S.clase(S.imc(p, a + k))]) })
        + C.tabla({ titulo: `Metabolismo basal a los 30 y 50 años`, cab: ['Sexo', '30 años', '50 años'], filas: ['mujer', 'hombre'].map((s) => [s === 'mujer' ? 'Mujer' : 'Hombre', ...[30, 50].map((e) => `${C.num(S.basal(s, p, a, e), 0)} kcal`)]) }),
      faq: [
        [`¿Es normal pesar ${p} kg midiendo ${a} cm?`, `El IMC es ${n2(v)}, que la OMS clasifica como ${S.clase(v).toLowerCase()}. El peso está ${dif}.`],
        [`¿Qué peso es normal para ${a} cm?`, `De ${n1(min)} a ${n1(max)} kg.`], consulta],
      prefiere: ['salud/imc/', `salud/peso-ideal-${a}-cm/`, `salud/agua-diaria-${p}-kg/`],
    });
  }

  for (const sexo of ['mujer', 'hombre']) for (const e of d.calorias.edades) for (const p of d.calorias.pesos[sexo]) {
    const a = d.calorias.altura[sexo];
    const valores = { sexo, edad: e, peso: p, altura: a, actividad: '1.375' };
    const r = C.ejecutar('calorias', valores);
    const quien = sexo === 'mujer' ? 'una mujer' : 'un hombre';
    paginas.push({
      ruta: `salud/calorias-${sexo}-${e}-anos-${p}-kg/`, grupo: `Calorías de ${sexo}`, etiqueta: `Calorías: ${sexo} de ${e} años y ${p} kg`,
      titulo: `Calorías diarias: ${sexo} de ${e} años y ${p} kg`, h1: `Calorías diarias para ${quien} de ${e} años y ${p} kg`,
      descripcion: `${quien[0].toUpperCase() + quien.slice(1)} de ${e} años, ${p} kg y ${a} cm gasta unas ${C.num(r.valor, 0)} kcal al día con actividad ligera. Compara por altura y actividad.`,
      intro: `Con ${a} cm y actividad ligera, el gasto estimado es de ${C.num(r.valor, 0)} kcal al día. Cambia la altura y la actividad para ajustarlo.`,
      calc: 'calorias', valores, formula: fCal,
      ejemplo: r.frase,
      extra: C.tabla({ titulo: `Gasto diario con ${p} kg y ${e} años según la altura`, cab: ['Altura', 'Metabolismo basal', 'Actividad ligera', 'Actividad moderada'], filas: [-15, -10, -5, 0, 5, 10, 15].map((k) => { const b = S.basal(sexo, p, a + k, e); return [`${a + k} cm`, ...[1, 1.375, 1.55].map((f) => `${C.num(b * f, 0)} kcal`)]; }) }),
      faq: [
        [`¿Cuál es el metabolismo basal de ${quien} de ${e} años y ${p} kg?`, `Con ${a} cm, cerca de ${C.num(r.tmb, 0)} kcal al día.`],
        ['¿Cuánto cambia con más actividad?', `Pasar de actividad ligera a moderada sube la estimación a ${C.num(r.tmb * 1.55, 0)} kcal.`],
        ['¿Puedo usarlo para bajar de peso?', 'El resultado estima el gasto para mantener el peso. Un plan para bajar debe definirlo un profesional según tu salud.']],
      prefiere: ['salud/calorias/', ...(p % d.agua[2] === 0 ? [`salud/agua-diaria-${p}-kg/`] : [])],
    });
  }

  for (const p of pasos(d.agua)) {
    const [min, max] = C.ejecutar('agua', { peso: p }).valor;
    paginas.push({
      ruta: `salud/agua-diaria-${p}-kg/`, grupo: 'Agua diaria por peso', etiqueta: `Agua diaria con ${p} kg`,
      titulo: `¿Cuánta agua tomar al día si peso ${p} kg?`, h1: `Cuánta agua tomar al día con ${p} kg`,
      descripcion: `Con ${p} kg, la referencia es de ${n1(min)} a ${n1(max)} litros de agua al día, contando la de los alimentos. Mira cómo repartirla.`,
      intro: `La regla práctica da entre ${n1(min)} y ${n1(max)} litros al día, contando el agua de los alimentos.`,
      calc: 'agua', valores: { peso: p }, formula: fAgua,
      ejemplo: `Si pesas ${p} kg y cerca de 20% del agua viene de los alimentos, te quedan por beber entre ${n1(min * 0.8)} y ${n1(max * 0.8)} litros.`,
      extra: C.tabla({ titulo: 'Una forma de repartirla', cab: ['Momento', 'Cantidad'], filas: [['Mañana', 0.35], ['Tarde', 0.4], ['Noche', 0.25]].map(([m, f]) => [m, `${C.num(min * 1000 * f, 0)} a ${C.num(max * 1000 * f, 0)} ml`]) }),
      faq: [
        [`¿Cuántos vasos son con ${p} kg?`, `Entre ${Math.round(min * 4)} y ${Math.round(max * 4)} vasos de 250 ml, contando el agua de los alimentos.`],
        ['¿Y si hago ejercicio?', 'Necesitas más, según la duración, el calor y cuánto sudes. La sed y el color de la orina ayudan a orientarte.'],
        ['¿Hay personas que deben limitar el agua?', 'Sí, por ejemplo con ciertas enfermedades renales o cardiacas. En ese caso sigue la indicación médica.']],
      prefiere: ['salud/agua/', 'salud/calorias/'],
    });
  }
  // Las combinaciones usan pesos de 5 en 5 y el agua va de 2 en 2: se descartan enlaces a páginas que no existen.
  const rutas = new Set(paginas.map((p) => p.ruta));
  for (const p of paginas) p.prefiere = p.prefiere?.filter((r) => rutas.has(r));
  return { id: 'salud', nombre: 'Salud', actualizado: d.actualizado, scripts: ['salud'], resumen: 'IMC, calorías, peso saludable y agua diaria para adultos.', paginas };
};
