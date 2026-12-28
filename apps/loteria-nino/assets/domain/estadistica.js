// Ji-cuadrado, rangos, intervalo de Wilson y corrección de Holm.
function gammaLn(x) {
  const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let a = 0.99999999999980993;
  g.forEach((v, i) => { a += v / (x + i); });
  const t = x + 6.5;
  return 0.5 * Math.log(2 * Math.PI) + (x - 0.5) * Math.log(t) - t + Math.log(a);
}

// Gamma incompleta superior regularizada Q(a, x).
function gammaQ(a, x) {
  if (x <= 0) return 1;
  const factor = Math.exp(a * Math.log(x) - x - gammaLn(a));
  if (x < a + 1) {
    let termino = 1 / a, suma = termino;
    for (let n = 1; n < 500; n++) { termino *= x / (a + n); suma += termino; }
    return 1 - suma * factor;
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = 1 / (an * d + b);
    c = b + an / c;
    h *= d * c;
  }
  return factor * h;
}

// Con muchos grados de libertad gammaQ no converge: aproximación de Wilson-Hilferty.
function colaJiCuadrado(x, gl) {
  if (gl <= 2000) return gammaQ(gl / 2, x / 2);
  const z = (Math.cbrt(x / gl) - (1 - 2 / (9 * gl))) / Math.sqrt(2 / (9 * gl));
  const cola = gammaQ(0.5, (z * z) / 2) / 2;
  return z > 0 ? cola : 1 - cola;
}

function jiCuadrado(observados, probabilidades) {
  const n = observados.reduce((a, b) => a + b, 0);
  const estadistico = observados.reduce((s, o, i) => {
    const esperado = n * probabilidades[i];
    return s + (o - esperado) ** 2 / esperado;
  }, 0);
  const gl = observados.length - 1;
  return { n, gl, estadistico, p: colaJiCuadrado(estadistico, gl) };
}

// Posición de un valor en un array ordenado; los empates cuentan la mitad.
function rango(ordenados, valor) {
  const primero = (cumple) => {
    let bajo = 0, alto = ordenados.length;
    while (bajo < alto) {
      const medio = (bajo + alto) >> 1;
      if (cumple(ordenados[medio])) alto = medio; else bajo = medio + 1;
    }
    return bajo;
  };
  const menores = primero((x) => x >= valor - 1e-9);
  const iguales = primero((x) => x > valor + 1e-9) - menores;
  const total = ordenados.length;
  return { menores: menores / total, iguales: iguales / total, medio: (menores + iguales / 2) / total };
}

function wilson(aciertos, n, z = 1.96) {
  const p = aciertos / n, d = 1 + (z * z) / n;
  const centro = (p + (z * z) / (2 * n)) / d;
  const margen = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [centro - margen, centro + margen];
}

function holm(ps) {
  const orden = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]);
  const ajustados = new Array(ps.length);
  let maximo = 0;
  orden.forEach(([p, i], j) => {
    maximo = Math.max(maximo, Math.min(1, (ps.length - j) * p));
    ajustados[i] = maximo;
  });
  return ajustados;
}
