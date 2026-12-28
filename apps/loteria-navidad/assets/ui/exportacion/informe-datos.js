// Convierte los datos de una ejecución en tablas para CSV, Excel y PDF.
function configuracionDe(d) {
  return {
    sorteo: document.title, algoritmo: 'PCG32 (XSH-RR 64/32)', semilla: d.semilla.texto, secuencia: SECUENCIA_SORTEOS,
    sorteosSimulados: d.resultado.sorteos, universo: d.resultado.total, muestreo: 'rechazo sin sesgo de módulo',
    valoresRechazados: d.resultado.rechazos, segundos: Math.round(d.segundos * 100) / 100,
    sorteosPorSegundo: Math.round(d.resultado.sorteos / d.segundos), webWorker: d.conWorker,
  };
}

function tablaRanking(d, numeros) {
  return [['Posición', 'Número', 'Veces', 'Frecuencia', 'Diferencia', 'Desviación (z)', 'Percentil'],
    ...numeros.map((n) => {
      const f = d.ranking.fila(n);
      return [f.posicion, f.numero, f.veces, f.frecuencia, f.diferencia, f.z, f.percentil];
    })];
}

function hojasDe(d) {
  const { ranking, estructuras, digitos, intervalos, contrastes, puntos, pruebas } = d;
  return [
    { nombre: 'Ejecución', filas: Object.entries(configuracionDe(d)).map(([k, v]) => [k, typeof v === 'boolean' ? (v ? 'sí' : 'no') : v]) },
    { nombre: 'Pruebas', filas: [['Prueba', 'Resultado', 'Detalle'], ...pruebas.map((p) => [p.nombre, p.ok ? 'correcta' : 'FALLA', p.detalle])] },
    { nombre: 'Top 100', filas: tablaRanking(d, ranking.orden.slice(0, 100)) },
    { nombre: 'Bottom 100', filas: tablaRanking(d, ranking.ascendente.slice(0, 100)) },
    { nombre: 'Estructuras', filas: [['Grupo', 'Combinaciones', 'Apariciones', 'Observado', 'Teórico', 'Diferencia', 'z'],
      ...estructuras.map((g) => [g.nombre, g.combinaciones, g.apariciones, g.observado, g.teorico, g.diferencia, g.z])] },
    { nombre: 'Dígitos', filas: [['Cifra', 'Total', 'Pos. 1', 'Pos. 2', 'Pos. 3', 'Pos. 4', 'Pos. 5'],
      ...digitos.global.map((v, c) => [c, v, ...digitos.posicion.map((p) => p[c])])] },
    { nombre: 'Intervalos', filas: [['Desde', 'Observados', 'Esperados'],
      ...intervalos.observados.map((v, i) => [i * d.resultado.anchoTramo + 1, v, intervalos.esperados[i]])] },
    { nombre: 'Contrastes', filas: [['Contraste', 'Ji-cuadrado', 'g.l.', 'p', 'p ajustado (Holm)', 'Fiable'],
      ...contrastes.map((c) => [c.nombre, c.estadistico, c.gl, c.p, c.ajustado, c.fiable ? 'sí' : 'no'])] },
    { nombre: 'Puntuación', filas: [['Número', 'Frecuencia', 'Estructura', 'Total'],
      ...[...puntos.total.keys()].sort((a, b) => puntos.total[b] - puntos.total[a] || a - b).slice(0, 100)
        .map((n) => [cinco(n), puntos.frecuencia[n], puntos.estructura[n], puntos.total[n]])] },
  ];
}

function lineasPdf(d) {
  const lineas = ['INFORME DE SIMULACIÓN', 'Las frecuencias simuladas no cambian la probabilidad de ningún número.', ''];
  for (const hoja of hojasDe(d)) {
    lineas.push('', hoja.nombre.toUpperCase(), ...hoja.filas.map((f) => f
      .map((c) => (typeof c === 'number' && !Number.isInteger(c) ? c.toPrecision(4) : c)).join('   ')));
  }
  return lineas.concat('', 'Ranking de los 100.000 números: exportar el CSV.');
}
