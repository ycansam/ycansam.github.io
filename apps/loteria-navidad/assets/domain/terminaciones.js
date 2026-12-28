// Extracciones por terminación del Niño (datos publicados sin orden de salida).
const extraccionesDe = (tipo) => EXTRACCIONES.filter(([, t]) => t === tipo).sort((a, b) => a[0] - b[0]);
const aniosDe = (lista) => [...new Set(lista.map(([a]) => a))];

// Años en que cada tipo acertó el final del número y veces esperadas.
function terminacionesDelNumero(numero) {
  return [1, 2, 3, 4].map((cifras) => {
    const lista = extraccionesDe(cifras), final = numero.slice(-cifras);
    return { cifras, final, anios: lista.filter(([, , n]) => n === final).map(([a]) => a),
      esperadas: lista.length / 10 ** cifras, extracciones: lista.length, desde: Math.min(...aniosDe(lista)) };
  });
}

function repeticiones(cifras) {
  const lista = extraccionesDe(cifras), anios = aniosDe(lista).sort((a, b) => a - b), universo = 10 ** cifras;
  const porAnio = new Map(anios.map((a) => [a, lista.filter(([x]) => x === a).map(([, , n]) => n)]));
  let dentro = 0, esperadoDentro = 0, seguidos = 0, esperadoSeguidos = 0;
  const repetidos = [];
  anios.forEach((a, i) => {
    const actuales = porAnio.get(a), k = actuales.length;
    dentro += k - new Set(actuales).size;
    esperadoDentro += k - universo * (1 - (1 - 1 / universo) ** k);
    const previos = porAnio.get(anios[i - 1]);
    if (!previos) return;
    for (const n of new Set(actuales)) if (previos.includes(n)) { seguidos++; repetidos.push(`${n} (${anios[i - 1]}-${a})`); }
    const k0 = previos.length;
    esperadoSeguidos += universo * (1 - (1 - 1 / universo) ** k) * (1 - (1 - 1 / universo) ** k0);
  });
  return { cifras, dentro, esperadoDentro, seguidos, esperadoSeguidos, repetidos };
}

// Cifra en cada posición final: extracciones de 4, 3 y 2 cifras más los tres premios, mismos años.
function cifrasPorPosicionFinal(premios) {
  const desde = Math.min(...aniosDe(extraccionesDe(3)));
  const textos = EXTRACCIONES.filter(([a, t]) => t > 1 && a >= desde).map(([, , n]) => n)
    .concat(premios.filter(([a]) => a >= desde).map(([, , n]) => n));
  const contrastes = ['Unidades', 'Decenas', 'Centenas'].map((nombre, i) => {
    const cuenta = new Array(10).fill(0);
    for (const t of textos) if (t.length > i) cuenta[t[t.length - 1 - i]]++;
    return { nombre, cuenta, ...jiCuadrado(cuenta, new Array(10).fill(0.1)) };
  });
  const ajustados = holm(contrastes.map((c) => c.p));
  return { desde, contrastes: contrastes.map((c, i) => ({ ...c, ajustado: ajustados[i] })) };
}
