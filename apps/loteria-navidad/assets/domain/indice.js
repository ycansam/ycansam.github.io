// Índice 0-100 (40/40/20). Describe parecido, NO probabilidad de salir.
const PESOS = { matematico: 0.4, historico: 0.4, patrones: 0.2 };

function crearIndice(historico) {
  const q = Array.from({ length: 10 }, (_, a) => Array.from({ length: 10 }, (_, b) =>
    ((historico.parejas.get(`${a}${b}`) ?? 0) + 1) / (4 * historico.n + 100)));
  const izquierda = q.map((f) => f.reduce((s, x) => s + x, 0));
  const derecha = q.map((_, b) => q.reduce((s, f) => s + f[b], 0));
  const brutos = {
    matematico: (p) => UNIVERSO.clases.get(claseEstructura(p)),
    historico: (p) => p.cifras.reduce((s, c, i) => s + Math.log((historico.posicion[i][c] + 1) / (historico.n + 10) / 0.1), 0),
    patrones: (p) => [0, 1, 2, 3].reduce((s, i) => {
      const a = p.cifras[i], b = p.cifras[i + 1];
      return s + Math.log(q[a][b] / (izquierda[a] * derecha[b]));
    }, 0),
  };
  const claves = Object.keys(PESOS);
  const valores = Object.fromEntries(claves.map((k) => [k, Float64Array.from(UNIVERSO.perfiles, brutos[k])]));
  const ordenados = Object.fromEntries(claves.map((k) => [k, Float64Array.from(valores[k]).sort()]));
  const total = Float64Array.from({ length: TOTAL_NUMEROS }, (_, n) =>
    claves.reduce((s, k) => s + PESOS[k] * 100 * rango(ordenados[k], valores[k][n]).medio, 0));
  const totalOrdenado = Float64Array.from(total).sort();

  return (numero) => {
    const n = Number(numero);
    const rangos = Object.fromEntries(claves.map((k) => [k, rango(ordenados[k], valores[k][n])]));
    const posicion = rango(totalOrdenado, total[n]);
    return {
      partes: Object.fromEntries(claves.map((k) => [k, 100 * rangos[k].medio])),
      puntuacion: total[n],
      supera: posicion.menores,
      empata: posicion.iguales,
      probEstructura: valores.matematico[n] / TOTAL_NUMEROS,
      rareza: rangos.matematico.menores + rangos.matematico.iguales,
    };
  };
}
