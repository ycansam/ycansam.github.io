// Puntuación 0-100: mitad frecuencia simulada, mitad estructura. No es probabilidad de ganar.
const estructuraPorNumero = (() => {
  let calculada = null;
  return () => {
    if (calculada) return calculada;
    const indice = (nombre) => RASGOS.findIndex(([n]) => n === nombre);
    const partes = [
      [0.4, (p) => UNIVERSO.clases.get(claseEstructura(p))],
      ...['Suma de cifras', 'Cifras pares', 'Cifras altas (5-9)'].map((nombre) =>
        [0.2, (p) => UNIVERSO.rasgos[indice(nombre)].get(RASGOS[indice(nombre)][1](p))]),
    ];
    calculada = new Float64Array(UNIVERSO.numeros.length);
    for (const [peso, leer] of partes) {
      const valores = UNIVERSO.perfiles.map(leer);
      const ordenados = Float64Array.from(valores).sort();
      const percentiles = new Map();
      valores.forEach((v, n) => {
        if (!percentiles.has(v)) percentiles.set(v, rango(ordenados, v).medio);
        calculada[n] += peso * 100 * percentiles.get(v);
      });
    }
    return calculada;
  };
})();

function puntuarNumeros(ranking) {
  const estructura = estructuraPorNumero();
  const frecuencia = Float64Array.from(estructura, (_, n) => 100 * ranking.fila(n).percentil);
  const total = Float64Array.from(estructura, (e, n) => (e + frecuencia[n]) / 2);
  const ordenados = Float64Array.from(total).sort();
  const porEstructura = Array.from(estructura, (_, n) => n).sort((a, b) => estructura[b] - estructura[a] || a - b);
  return { frecuencia, estructura, total, porEstructura, global: (n) => rango(ordenados, total[n]).medio };
}
