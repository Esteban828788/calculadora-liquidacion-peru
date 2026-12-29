(function () {
  'use strict';
  const C = globalThis.Calc;
  const CLASES = [[18.5, 'Bajo peso'], [25, 'Peso normal'], [30, 'Sobrepeso'], [35, 'Obesidad grado I'], [40, 'Obesidad grado II'], [Infinity, 'Obesidad grado III']];
  const ACTIVIDAD = [['1.2', 'Sedentaria'], ['1.375', 'Ligera (1 a 3 días por semana)'], ['1.55', 'Moderada (3 a 5 días)'], ['1.725', 'Alta (6 a 7 días)']];
  const SEXO = [['mujer', 'Mujer'], ['hombre', 'Hombre']];
  const metros = (cm) => cm / 100;
  const kg = (n) => C.num(n, 1) + ' kg';
  const adultos = 'Valores para adultos. No aplican a menores de 18 años ni durante el embarazo.';
  const altura = C.campo('altura', 'Altura (cm)', 165, 120, 230);
  const peso = C.campo('peso', 'Peso (kg)', 65, 30, 300);

  const imc = (p, a) => p / metros(a) ** 2;
  const clase = (v) => CLASES.find(([tope]) => v < tope)[1];
  const rango = (a) => [18.5 * metros(a) ** 2, 25 * metros(a) ** 2];
  // Devine: solo está definida desde 152.4 cm (5 pies).
  const devine = (a, sexo) => (a < 152.4 ? null : (sexo === 'mujer' ? 45.5 : 50) + 2.3 * (a / 2.54 - 60));
  const basal = (sexo, p, a, edad) => 10 * p + 6.25 * a - 5 * edad + (sexo === 'mujer' ? -161 : 5);
  C.salud = { imc, clase, rango, devine, basal, ACTIVIDAD, kg };

  C.definir('imc', [peso, altura], ({ peso: p, altura: a }) => {
    const v = imc(p, a);
    const [min, max] = rango(a);
    const m2 = metros(a) ** 2;
    return {
      valor: v,
      rotulo: 'Tu IMC', total: C.num(v, 2),
      frase: 'Con ' + C.corto(p) + ' kg y ' + C.corto(a) + ' cm, el IMC es ' + C.num(v, 2) + ': ' + clase(v).toLowerCase() + ' según la OMS.',
      pasos: [
        ['IMC', C.corto(p) + ' ÷ (' + metros(a) + ' × ' + metros(a) + ')', C.num(v, 2)],
        ['Rango de peso normal', 'IMC desde 18.5 y menor de 25 para ' + C.corto(a) + ' cm', C.num(min, 1) + ' a ' + kg(max)],
      ],
      tabla: {
        titulo: 'Clasificación OMS para ' + C.corto(a) + ' cm', cab: ['Clasificación', 'IMC', 'Peso'],
        filas: [
          ['Bajo peso', 'Menos de 18.5', 'Menos de ' + kg(18.5 * m2)],
          ['Peso normal', '18.5 a menos de 25', C.num(min, 1) + ' a ' + kg(max)],
          ['Sobrepeso', '25 a menos de 30', C.num(25 * m2, 1) + ' a ' + kg(30 * m2)],
          ['Obesidad grado I', '30 a menos de 35', C.num(30 * m2, 1) + ' a ' + kg(35 * m2)],
          ['Obesidad grado II', '35 a menos de 40', C.num(35 * m2, 1) + ' a ' + kg(40 * m2)],
          ['Obesidad grado III', '40 o más', 'Desde ' + kg(40 * m2)],
        ],
      },
      notas: [adultos, 'El IMC no distingue músculo de grasa ni es un diagnóstico.'],
    };
  });

  C.definir('peso-ideal', [altura], ({ altura: a }) => {
    const [min, max] = rango(a);
    const [m, h] = [devine(a, 'mujer'), devine(a, 'hombre')];
    return {
      valor: [min, max],
      rotulo: 'Peso saludable', total: C.num(min, 1) + ' a ' + kg(max),
      frase: 'Para ' + C.corto(a) + ' cm, un IMC normal corresponde a un peso entre ' + C.num(min, 1) + ' y ' + kg(max) + '.',
      pasos: [
        ['Límite inferior', '18.5 × ' + metros(a) + '²', kg(min)],
        ['Límite superior', '25 × ' + metros(a) + '²', kg(max)],
        ...(m === null ? [] : [
          ['Fórmula de Devine, mujer', '45.5 + 2.3 × (altura en pulgadas − 60)', kg(m)],
          ['Fórmula de Devine, hombre', '50 + 2.3 × (altura en pulgadas − 60)', kg(h)],
        ]),
      ],
      tabla: { titulo: 'Alturas cercanas', cab: ['Altura', 'Desde', 'Hasta'], filas: [-4, -2, 0, 2, 4].map((d) => { const r = rango(a + d); return [C.corto(a + d) + ' cm', kg(r[0]), kg(r[1])]; }) },
      notas: [adultos, 'No existe un único peso ideal: el rango es más útil que una cifra exacta.'],
    };
  });

  C.definir('calorias', [
    C.opcion('sexo', 'Sexo', 'mujer', SEXO), C.campo('edad', 'Edad', 30, 18, 100, { entero: true }), peso, altura,
    C.opcion('actividad', 'Actividad física', '1.375', ACTIVIDAD),
  ], ({ sexo, edad, peso: p, altura: a, actividad }) => {
    const tmb = basal(sexo, p, a, edad);
    const valor = tmb * Number(actividad);
    const kcal = (n) => C.num(n, 0) + ' kcal';
    return {
      valor, tmb,
      rotulo: 'Calorías para mantener el peso', total: kcal(valor),
      frase: 'Una persona con estos datos gasta cerca de ' + kcal(valor) + ' al día, de las que ' + kcal(tmb) + ' corresponden al metabolismo basal.',
      pasos: [
        ['Metabolismo basal', '10 × ' + C.corto(p) + ' + 6.25 × ' + C.corto(a) + ' − 5 × ' + edad + (sexo === 'mujer' ? ' − 161' : ' + 5'), kcal(tmb)],
        ['Gasto diario', C.num(tmb, 0) + ' × ' + actividad, kcal(valor)],
      ],
      tabla: { titulo: 'Gasto diario según tu actividad', cab: ['Actividad', 'Calorías al día'], filas: ACTIVIDAD.map(([f, n]) => [n, kcal(tmb * f)]) },
      notas: [adultos, 'Es una estimación. Consulta a un nutricionista antes de cambiar tu alimentación.'],
    };
  });

  C.definir('agua', [peso], ({ peso: p }) => {
    const [min, max] = [p * 0.03, p * 0.035];
    const litros = (n) => C.num(n, 1) + ' litros';
    return {
      valor: [min, max],
      rotulo: 'Agua al día', total: C.num(min, 1) + ' a ' + litros(max),
      frase: 'Con ' + C.corto(p) + ' kg, la regla práctica da entre ' + C.num(min, 1) + ' y ' + litros(max) + ' de agua al día, contando la de los alimentos.',
      pasos: [
        ['Mínimo orientativo', C.corto(p) + ' kg × 30 ml', litros(min)],
        ['Máximo orientativo', C.corto(p) + ' kg × 35 ml', litros(max)],
        ['En vasos de 250 ml', C.num(min * 1000, 0) + ' a ' + C.num(max * 1000, 0) + ' ml ÷ 250', Math.round(min * 4) + ' a ' + Math.round(max * 4) + ' vasos'],
      ],
      tabla: { titulo: 'Pesos cercanos', cab: ['Peso', 'Desde', 'Hasta'], filas: [-10, -5, 0, 5, 10].map((d) => [C.corto(p + d) + ' kg', litros((p + d) * 0.03), litros((p + d) * 0.035)]) },
      notas: ['Es una regla práctica, no una indicación médica. El calor y el ejercicio aumentan la necesidad.', 'Si tienes una enfermedad renal o cardiaca, sigue la cantidad que indique tu médico.'],
    };
  });
})();
