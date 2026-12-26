// Cada grupo: nombre y condición sobre el perfil del número.
const GRUPOS_ESTRUCTURA = [
  ...['5 cifras distintas', 'una pareja', 'dos parejas', 'un trío', 'trío y pareja', 'cuarteto', 'quinteto']
    .map((patron) => [`Patrón: ${patron}`, (p) => p.patron === patron]),
  ['Capicúa', (p) => p.simetria === 'capicúa'],
  ['Secuencia ascendente (3 o más)', (p) => p.subida >= 3],
  ['Secuencia descendente (3 o más)', (p) => p.bajada >= 3],
  ['Cifras consecutivas (2 o más en escalera)', (p) => p.subida >= 2 || p.bajada >= 2],
  ['Cifras iguales seguidas', (p) => p.consecutivas >= 1],
  ['Predominio de pares (3 o más)', (p) => p.pares >= 3],
  ['Predominio de impares (3 o más)', (p) => p.pares <= 2],
  ['Predominio de altas 5-9 (3 o más)', (p) => p.altas >= 3],
  ['Predominio de bajas 0-4 (3 o más)', (p) => p.altas <= 2],
  ...Array.from({ length: 46 }, (_, s) => [`Suma ${s}`, (p) => p.suma === s]),
];

function analizarEstructuras(veces, sorteos) {
  return GRUPOS_ESTRUCTURA.map(([nombre, cumple]) => {
    let combinaciones = 0, apariciones = 0;
    UNIVERSO.perfiles.forEach((p, n) => {
      if (cumple(p)) { combinaciones++; apariciones += veces[n]; }
    });
    const teorico = combinaciones / veces.length, observado = apariciones / sorteos;
    const z = (apariciones - sorteos * teorico) / Math.sqrt(sorteos * teorico * (1 - teorico));
    return { nombre, combinaciones, apariciones, observado, teorico, diferencia: observado - teorico, z };
  });
}
