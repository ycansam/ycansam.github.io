// Construye todo lo que necesita un informe a partir de la lista de premios.
// Parejas de premios de años distintos con el mismo número.
const contarCoincidencias = (porNumero) => [...porNumero.values()].reduce((total, veces) =>
  total + veces.reduce((s, v, i) => s + veces.slice(0, i).filter((u) => u.anio !== v.anio).length, 0), 0);

function crearAnalisis(premios) {
  const uniformes = premios.filter(([anio]) => anio >= UNIFORME_DESDE);
  const historico = analizarHistorico(uniformes);
  return {
    historico,
    apariciones: agruparPorNumero(premios),
    contrastes: contrastar(historico),
    repetidos: {
      esperados: repetidosEsperados(uniformes, TOTAL_NUMEROS),
      observados: contarCoincidencias(historico.porNumero),
    },
    puntuar: crearIndice(historico),
    ultimoAnio: Math.max(...premios.map(([anio]) => anio)),
  };
}
