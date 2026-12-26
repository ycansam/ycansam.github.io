// Apartados del informe propios del Niño.
function apartadoTerminaciones({ numero }) {
  const nombres = { 1: 'Reintegro', 2: '2 cifras', 3: '3 cifras', 4: '4 cifras' };
  return `<p>Acertar una terminación no es acertar el número. Probabilidad de cobrar algo en un sorteo: <b>${porcentaje(probCobrarAlgo())}</b> (aproximada).</p>` +
    tabla(['Premio por terminación', 'Euros por décimo', 'Probabilidad'], PREMIOS_TERMINACION.map(([n, p, e]) => [n, entero(e), porcentaje(p)])) +
    `<h3>Historial de los finales del ${numero}</h3>` +
    tabla(['Extracción', 'Final', 'Veces', 'Esperadas', 'Años'], terminacionesDelNumero(numero).map((t) =>
      [`${nombres[t.cifras]} (desde ${t.desde})`, t.final, t.anios.length, decimal(t.esperadas, 4), t.anios.join(', ') || '—']));
}

function apartadoRepeticiones() {
  const filas = [2, 3, 4].map(repeticiones);
  return tabla(['Extracciones', 'Repetidas en el mismo año', 'Esperadas', 'Repetidas en años seguidos', 'Esperadas', 'Cuáles'],
    filas.map((r) => [`${r.cifras} cifras`, r.dentro, decimal(r.esperadoDentro, 2), r.seguidos, decimal(r.esperadoSeguidos, 2), r.repetidos.join(', ') || '—'])) +
    '<p>Según la teoría, una cifra se repite inmediatamente con probabilidad 1/10; un par concreto (7-7, 7-8) 1/100; un trío concreto (7-7-7, 1-2-3, 9-8-7) 1/1000; la siguiente cifra sube el 45 % de las veces, baja el 45 % y cambia de par a impar el 50 %.</p>' +
    '<p><b>No se analiza la consecutividad observada:</b> las listas publicadas vienen ordenadas, no en el orden en que salieron las bolas.</p>';
}

function apartadoExtracciones() {
  const { desde, contrastes } = cifrasPorPosicionFinal(HISTORICO.concat(almacenSorteos.todos()));
  return tabla(['Posición', ...'0123456789', 'p ajustado (Holm)', 'Resultado'], contrastes.map((c) =>
    [c.nombre, ...c.cuenta, decimal(c.ajustado, 3), c.ajustado < 0.05 ? '<b>desviación detectada</b>' : 'no se detecta desviación'])) +
    `<p>Extracciones de 4, 3 y 2 cifras y los tres premios desde ${desde}. No entran en la puntuación y no se actualizan con los sorteos que añadas salvo los premios.</p>`;
}
