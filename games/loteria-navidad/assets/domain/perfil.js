// Características de un número de 5 cifras (texto).
const PATRONES = {
  '11111': '5 cifras distintas', '2111': 'una pareja', '221': 'dos parejas',
  '311': 'un trío', '32': 'trío y pareja', '41': 'cuarteto', '5': 'quinteto',
};

function rachaEscalera(cifras, paso) {
  let mejor = 1, actual = 1;
  for (let i = 1; i < cifras.length; i++) {
    actual = cifras[i] - cifras[i - 1] === paso ? actual + 1 : 1;
    mejor = Math.max(mejor, actual);
  }
  return mejor;
}

function simetria([a, b, , d, e]) {
  if (a === e && b === d) return 'capicúa';
  if (a === e) return 'solo extremos iguales';
  return b === d ? 'solo interiores en espejo' : 'ninguna';
}

function perfilar(numero) {
  const cifras = [...numero].map(Number);
  const veces = new Map();
  for (const c of cifras) veces.set(c, (veces.get(c) ?? 0) + 1);
  const forma = [...veces.values()].sort((a, b) => b - a).join('');
  const contiguas = cifras.slice(1).filter((c, i) => c === cifras[i]).length;
  const paresIguales = [...veces.values()].reduce((s, v) => s + (v * (v - 1)) / 2, 0);
  return {
    cifras,
    patron: PATRONES[forma],
    distintas: veces.size,
    consecutivas: contiguas,
    separadas: paresIguales - contiguas,
    subida: rachaEscalera(cifras, 1),
    bajada: rachaEscalera(cifras, -1),
    simetria: simetria(cifras),
    suma: cifras.reduce((a, b) => a + b, 0),
    pares: cifras.filter((c) => c % 2 === 0).length,
    altas: cifras.filter((c) => c >= 5).length,
    diferencias: cifras.slice(1).map((c, i) => c - cifras[i]),
  };
}

const claseEstructura = (p) => [p.patron, p.consecutivas, p.simetria, p.subida, p.bajada].join('|');

const RASGOS = [
  ['Patrón de repetición', (p) => p.patron],
  ['Cifras diferentes', (p) => p.distintas],
  ['Repeticiones consecutivas', (p) => p.consecutivas],
  ['Repeticiones no consecutivas', (p) => p.separadas],
  ['Escalera ascendente más larga', (p) => p.subida],
  ['Escalera descendente más larga', (p) => p.bajada],
  ['Simetría', (p) => p.simetria],
  ['Suma de cifras', (p) => p.suma],
  ['Cifras pares', (p) => p.pares],
  ['Cifras altas (5-9)', (p) => p.altas],
];
