// Intervalos entre apariciones de un mismo número y su valor esperado.
function analizarIntervalos(r) {
  const p = 1 / r.total, N = r.sorteos, tramos = r.histograma.length - 1;
  let distintos = 0;
  r.veces.forEach((v) => { if (v) distintos++; });
  const esperados = new Array(tramos + 1).fill(0);
  let potencia = 1, acumulado = 0;
  for (let k = 1; k <= Math.min(N - 1, tramos * r.anchoTramo); k++) {
    const e = (N - k) * p * potencia;
    esperados[Math.floor((k - 1) / r.anchoTramo)] += e;
    acumulado += e;
    potencia *= 1 - p;
  }
  const totalEsperado = N - r.total * -Math.expm1(N * Math.log1p(-p));
  esperados[tramos] = Math.max(0, totalEsperado - acumulado);
  const sinSalir = Array.from({ length: r.total }, (_, n) => n)
    .sort((a, b) => r.ultimo[a] - r.ultimo[b] || a - b).slice(0, 20)
    .map((n) => ({ numero: cinco(n), sorteos: N - r.ultimo[n] }));
  return { cantidad: N - distintos, totalEsperado, observados: Array.from(r.histograma), esperados, sinSalir };
}
