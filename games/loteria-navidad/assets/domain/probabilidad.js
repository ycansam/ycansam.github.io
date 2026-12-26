const enVariosSorteos = (p, sorteos) => -Math.expm1(sorteos * Math.log1p(-p));

// 13 premios directos sin reemplazo + aproximaciones (circulares) de los 3 primeros.
const probAlgunPremio = (M) => 1 - ((M - 4) * (M - 5) * (M - 13)) / (M * (M - 1) * (M - 2));

// Parejas de premios de sorteos distintos que coinciden por azar.
function repetidosEsperados(premios, M) {
  const porAnio = new Map();
  for (const [anio] of premios) porAnio.set(anio, (porAnio.get(anio) ?? 0) + 1);
  let acumulados = 0, esperados = 0;
  for (const k of porAnio.values()) { esperados += (k * acumulados) / M; acumulados += k; }
  return esperados;
}

const agruparPorNumero = (historico) => {
  const grupos = new Map();
  for (const [anio, categoria, numero] of historico) {
    if (!grupos.has(numero)) grupos.set(numero, []);
    grupos.get(numero).push({ anio, categoria });
  }
  return grupos;
};
