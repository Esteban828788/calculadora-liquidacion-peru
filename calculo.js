// Cálculo puro de la liquidación. Sin DOM: lo usan app.js y calculo.test.js.
(function (raiz) {
  'use strict';

  // Al cambiar el sueldo mínimo, agrega una fila arriba con su fecha de vigencia.
  const RMV = [
    { desde: '2026-10-01', monto: 1230 }, // D.S. 015-2026-TR
    { desde: '2025-01-01', monto: 1130 },
  ];

  // Fracción de una remuneración que reconoce cada régimen.
  const REGIMENES = {
    general: { nombre: 'Régimen general', cts: 1, gratificacion: 1, vacaciones: 1 },
    pequena: { nombre: 'Pequeña empresa', cts: 0.5, gratificacion: 0.5, vacaciones: 0.5 },
    micro: { nombre: 'Microempresa', cts: 0, gratificacion: 0, vacaciones: 0.5 },
  };

  const DIA = 86400000;
  const fecha = (anio, mes, dia) => new Date(Date.UTC(anio, mes, dia));
  const mayor = (a, b) => (a > b ? a : b);
  const centimos = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

  function leerFecha(texto) {
    const d = new Date(texto + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto) || isNaN(d) || d.toISOString().slice(0, 10) !== texto) {
      throw new Error('Completa ambas fechas con días válidos.');
    }
    return d;
  }

  function sumarMeses(d, n) {
    const ultimoDia = fecha(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0).getUTCDate();
    return fecha(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(d.getUTCDate(), ultimoDia));
  }

  // Meses completos y días restantes, contando el primer y el último día.
  function tiempo(inicio, fin) {
    const limite = new Date(fin.getTime() + DIA);
    let meses = 0;
    while (sumarMeses(inicio, meses + 1) <= limite) meses++;
    return { meses, dias: Math.max(0, Math.round((limite - sumarMeses(inicio, meses)) / DIA)) };
  }

  // Solo meses calendario trabajados del primer al último día.
  function mesesCalendario(inicio, fin) {
    let n = 0;
    let mes = fecha(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1);
    for (; mes <= fin; mes = sumarMeses(mes, 1)) {
      if (mes >= inicio && new Date(sumarMeses(mes, 1) - DIA) <= fin) n++;
    }
    return n;
  }

  function rmvVigente(cese) {
    const fila = RMV.find((r) => leerFecha(r.desde) <= cese);
    if (!fila) throw new Error('Esta calculadora cubre ceses desde el 1 de enero de 2025.');
    return fila.monto;
  }

  function monto(valor, nombre) {
    const n = Number(valor || 0);
    if (!Number.isFinite(n) || n < 0) throw new Error(nombre + ' debe ser cero o un número positivo.');
    return n;
  }

  function calcular(datos) {
    const regimen = REGIMENES[datos.regimen];
    if (!regimen) throw new Error('Elige un régimen laboral.');
    const ingreso = leerFecha(datos.ingreso);
    const cese = leerFecha(datos.cese);
    if (cese < ingreso) throw new Error('La fecha de cese debe ser posterior a la de ingreso.');
    const sueldo = monto(datos.sueldo, 'El sueldo');
    if (sueldo === 0) throw new Error('Ingresa tu sueldo mensual bruto.');
    const variable = monto(datos.variable, 'El promedio variable');
    const diasPendientes = monto(datos.diasPendientes, 'Los días de vacaciones');

    const rmv = rmvVigente(cese);
    const asignacion = datos.asignacionFamiliar ? rmv * 0.1 : 0;
    const base = sueldo + variable + asignacion;
    const servicio = tiempo(ingreso, cese);
    const cumpleUnMes = servicio.meses >= 1;
    const anio = cese.getUTCFullYear();
    const mes = cese.getUTCMonth();

    // Gratificación: periodos enero-junio y julio-diciembre.
    const inicioSemestre = fecha(anio, mes < 6 ? 0 : 6, 1);
    const navidadExigible = mes === 11 && cese.getUTCDate() >= 15;
    const navidadPagada = navidadExigible && !datos.navidadImpaga;
    const mesesGrati = cumpleUnMes && !navidadPagada
      ? mesesCalendario(mayor(ingreso, inicioSemestre), cese) : 0;
    const gratificacion = centimos(base * regimen.gratificacion / 6 * mesesGrati);
    const tasa = datos.eps ? 0.0675 : 0.09;
    const bonificacion = centimos(gratificacion * tasa);

    // CTS: semestres noviembre-abril y mayo-octubre.
    const semestreMayo = mes >= 4 && mes <= 9;
    const anioInicio = mes < 4 ? anio - 1 : anio;
    const inicioCts = fecha(anioInicio, semestreMayo ? 4 : 10, 1);
    const tCts = cumpleUnMes ? tiempo(mayor(ingreso, inicioCts), cese) : { meses: 0, dias: 0 };

    // Gratificación recibida dentro del semestre de CTS (art. 18 del TUO).
    const estimada = datos.gratificacionRecibida === '' || datos.gratificacionRecibida == null;
    let recibida;
    if (!estimada) {
      recibida = monto(datos.gratificacionRecibida, 'La gratificación recibida');
    } else if (navidadExigible && datos.navidadImpaga) {
      recibida = gratificacion;
    } else {
      const pago = fecha(anioInicio, semestreMayo ? 6 : 11, 15);
      const desde = fecha(anioInicio, semestreMayo ? 0 : 6, 1);
      const hasta = fecha(anioInicio, semestreMayo ? 6 : 12, 0);
      const meses = cese >= pago && ingreso <= pago ? mesesCalendario(mayor(ingreso, desde), hasta) : 0;
      recibida = centimos(base * regimen.gratificacion / 6 * meses);
    }
    const computableCts = base + recibida / 6;
    const cts = centimos(computableCts * regimen.cts * (tCts.meses / 12 + tCts.dias / 360));

    // Vacaciones: desde el último aniversario. Si el cese completa el año exacto, se debe íntegro.
    const anioExacto = servicio.meses > 0 && servicio.meses % 12 === 0 && servicio.dias === 0;
    const tVac = cumpleUnMes
      ? { meses: anioExacto ? 12 : servicio.meses % 12, dias: servicio.dias }
      : { meses: 0, dias: 0 };
    const vacaciones = centimos(base * regimen.vacaciones * (tVac.meses / 12 + tVac.dias / 360));
    const pendientes = centimos(base / 30 * diasPendientes);

    return {
      regimen, servicio, rmv, asignacion, base,
      cts, tCts, computableCts, recibida, estimada,
      gratificacion, mesesGrati, bonificacion, tasa, navidadExigible, navidadPagada,
      vacaciones, tVac, pendientes, diasPendientes, cumpleUnMes,
      total: centimos(cts + gratificacion + bonificacion + vacaciones + pendientes),
    };
  }

  const api = { calcular, REGIMENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Liquidacion = api;
})(this);
