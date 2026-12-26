// Frecuencias observadas en una lista de premios [año, categoría, número].
function sumar(mapa, clave) { mapa.set(clave, (mapa.get(clave) ?? 0) + 1); }

function analizarHistorico(premios) {
  const posicion = Array.from({ length: 5 }, () => new Array(10).fill(0));
  const cifra = new Array(10).fill(0);
  const parejas = new Map(), trios = new Map();
  const perfiles = premios.map(([, , n]) => perfilar(n));
  for (const [, , n] of premios) {
    [...n].forEach((c, i) => { posicion[i][c]++; cifra[c]++; });
    for (let i = 0; i < 4; i++) sumar(parejas, n.slice(i, i + 2));
    for (let i = 0; i < 3; i++) sumar(trios, n.slice(i, i + 3));
  }
  return { n: premios.length, posicion, cifra, parejas, trios, rasgos: contarRasgos(perfiles), porNumero: agruparPorNumero(premios) };
}

// Ocho contrastes fijados de antemano contra el sorteo uniforme.
function contrastar(historico) {
  const uniforme = new Array(10).fill(0.1);
  const binomial = [1, 5, 10, 10, 5, 1].map((x) => x / 32);
  const rasgo = (nombre) => historico.rasgos[RASGOS.findIndex(([n]) => n === nombre)];
  const reparto = (nombre) => [0, 1, 2, 3, 4, 5].map((k) => rasgo(nombre).get(k) ?? 0);
  // Con pocos premios se juntan 0-1 y 4-5 para que ninguna casilla espere menos de 5.
  const binomialValido = (nombre) => {
    const observados = reparto(nombre);
    if (historico.n / 32 >= 5) return jiCuadrado(observados, binomial);
    const agrupar = ([a, b, c, d, e, f]) => [a + b, c, d, e + f];
    return jiCuadrado(agrupar(observados), agrupar(binomial));
  };
  const patron = (nombre) => rasgo('Patrón de repetición').get(nombre) ?? 0;
  const patrones = [patron('5 cifras distintas'), patron('una pareja'), patron('dos parejas'),
    ['un trío', 'trío y pareja', 'cuarteto', 'quinteto'].reduce((s, n) => s + patron(n), 0)];
  const contrastes = [
    ...historico.posicion.map((obs, i) => [`Cifra en la posición ${i + 1}`, jiCuadrado(obs, uniforme)]),
    ['Cantidad de cifras pares', binomialValido('Cifras pares')],
    ['Cantidad de cifras altas', binomialValido('Cifras altas (5-9)')],
    ['Patrón de repetición', jiCuadrado(patrones, [0.3024, 0.504, 0.108, 0.0856])],
  ];
  const ajustados = holm(contrastes.map(([, r]) => r.p));
  return contrastes.map(([nombre, r], i) => [nombre, { ...r, pAjustado: ajustados[i], w: Math.sqrt(r.estadistico / r.n) }]);
}
