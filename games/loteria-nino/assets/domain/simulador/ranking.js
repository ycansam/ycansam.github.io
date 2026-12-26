const cinco = (n) => String(n).padStart(5, '0');

function crearRanking(veces, sorteos) {
  const total = veces.length, esperado = sorteos / total;
  const sigma = Math.sqrt(esperado * (1 - 1 / total));
  const numeros = Array.from({ length: total }, (_, n) => n);
  const orden = [...numeros].sort((a, b) => veces[b] - veces[a] || a - b);
  const posicion = new Uint32Array(total), empatados = new Map();
  orden.forEach((n, i) => {
    posicion[n] = i > 0 && veces[orden[i - 1]] === veces[n] ? posicion[orden[i - 1]] : i + 1;
    empatados.set(veces[n], (empatados.get(veces[n]) ?? 0) + 1);
  });
  const percentilDe = (n) => (total - posicion[n] - empatados.get(veces[n]) + 1 + empatados.get(veces[n]) / 2) / total;
  const fila = (n) => ({
    n, numero: cinco(n), veces: veces[n], frecuencia: veces[n] / sorteos, diferencia: veces[n] - esperado,
    z: (veces[n] - esperado) / sigma, percentil: percentilDe(n), posicion: posicion[n], empatados: empatados.get(veces[n]),
  });
  const ascendente = [...numeros].sort((a, b) => veces[a] - veces[b] || a - b);
  const listas = {
    'Los 100 que más han salido': () => orden.slice(0, 100),
    'Los 100 que menos han salido': () => ascendente.slice(0, 100),
    'Los 100 más cercanos a lo esperado': () => [...numeros].sort((a, b) => Math.abs(veces[a] - esperado) - Math.abs(veces[b] - esperado) || a - b).slice(0, 100),
    'Mayores desviaciones positivas': () => orden.filter((n) => veces[n] > esperado).slice(0, 100),
    'Mayores desviaciones negativas': () => ascendente.filter((n) => veces[n] < esperado).slice(0, 100),
    'Han salido exactamente lo esperado': () => numeros.filter((n) => veces[n] === esperado),
    'No han salido nunca': () => numeros.filter((n) => veces[n] === 0),
    'Ranking completo': () => orden,
  };
  const distintos = total - (empatados.get(0) ?? 0);
  return { total, sorteos, esperado, sigma, orden, ascendente, fila, listas, distintos };
}
