function pintarPanel(d) {
  const { ranking, resultado: r, pruebas } = d;
  const mejor = ranking.fila(ranking.orden[0]), peor = ranking.fila(ranking.ascendente[0]);
  const mio = d.seguido === null ? null : ranking.fila(d.seguido);
  salida('panel').innerHTML = tabla(['Medida', 'Resultado', 'Esperado por azar'], [
    ['Sorteos simulados', entero(r.sorteos), '—'],
    ['Número que más ha salido', `${mejor.numero} (${entero(mejor.veces)} veces)`, '—'],
    ['Número que menos ha salido', `${peor.numero} (${entero(peor.veces)} veces)`, '—'],
    ...(mio ? [[`Tu número, ${mio.numero}`, `${entero(mio.veces)} veces`, decimal(ranking.esperado)]] : []),
    ['Números que no han salido nunca', entero(r.total - ranking.distintos), decimal(r.total * Math.exp(-ranking.esperado), 2)],
    ['Premiado igual al del sorteo anterior', entero(r.seguidos), decimal((r.sorteos - 1) / r.total)],
    ['Velocidad', `${entero(r.sorteos / d.segundos)} sorteos/s`, '—'],
  ]) + '<h3>Pruebas automáticas</h3>' +
    tabla(['Prueba', 'Resultado', 'Detalle'], pruebas.map((p) => [p.nombre, p.ok ? '✔ correcta' : '<b>✘ falla</b>', p.detalle])) +
    '<p>Superar estas pruebas no demuestra que el generador sea perfectamente aleatorio.</p>';
}
