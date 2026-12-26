// Ji-cuadrado contra el sorteo uniforme, con corrección de Holm.
function contrastarSimulacion(r, digitos, estructuras) {
  const uniforme = (k) => new Array(k).fill(1 / k);
  const patrones = estructuras.filter((g) => g.nombre.startsWith('Patrón'));
  const sumas = estructuras.filter((g) => g.nombre.startsWith('Suma '));
  const casos = [
    ['Los 100.000 números', r.veces, uniforme(r.total)],
    ...digitos.posicion.map((o, i) => [`Cifra en la posición ${i + 1}`, o, uniforme(10)]),
    ...digitos.parejas.map((o, i) => [`Pareja en las posiciones ${i + 1}-${i + 2}`, o, uniforme(100)]),
    ...digitos.trios.map((o, i) => [`Trío en las posiciones ${i + 1}-${i + 3}`, o, uniforme(1000)]),
    ['Patrón de repetición', patrones.map((g) => g.apariciones), patrones.map((g) => g.teorico)],
    ['Suma de cifras', sumas.map((g) => g.apariciones), sumas.map((g) => g.teorico)],
  ];
  const resultados = casos.map(([nombre, observados, probs]) => {
    const lista = Array.from(observados);
    const minimoEsperado = probs.reduce((m, p) => Math.min(m, p * r.sorteos), Infinity);
    return { nombre, ...jiCuadrado(lista, probs), fiable: minimoEsperado >= 5 };
  });
  const ajustados = holm(resultados.map((x) => x.p));
  return resultados.map((x, i) => ({ ...x, ajustado: ajustados[i] }));
}

// Cuántos números se esperan con exactamente k apariciones (binomial).
function numerosEsperadosCon(k, sorteos, total) {
  const p = 1 / total;
  return total * Math.exp(gammaLn(sorteos + 1) - gammaLn(k + 1) - gammaLn(sorteos - k + 1) + k * Math.log(p) + (sorteos - k) * Math.log1p(-p));
}
