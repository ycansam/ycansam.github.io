// Compara la habitualidad y puntuación de los premiados simulados, reales y el universo.
let analisisPremios = null;

function pintarComparacion(d) {
  const premios = HISTORICO.concat(almacenSorteos.todos());
  if (!analisisPremios) {
    const analisis = crearAnalisis(premios);
    analisisPremios = UNIVERSO.numeros.map(analisis.puntuar);
  }
  const universo = analisisPremios, azar = crearPcg32(d.semilla.hi, d.semilla.lo, 0, SECUENCIA_PREMIOS);
  const simulados = [];
  d.resultado.veces.forEach((peso, n) => { if (peso) simulados.push({ ...universo[n], peso }); });
  $('comparacion').innerHTML = `<h3>¿Salen habituales los premiados por azar?</h3>` + tabla(CABECERA_RESUMEN, [
    filaResumen('Sorteos simulados', simulados),
    filaResumen('Simulados: tantos como premios reales', premios.map(() => universo[azar.entero(TOTAL_NUMEROS)])),
    filaResumen('Premios reales', premios.map(([, , n]) => universo[Number(n)])),
    filaResumen('Los 100.000 números', universo),
  ]) + '<p>Con millones de sorteos las cifras coinciden con las de los 100.000 números; con pocos, bailan según la semilla.</p>';
}
