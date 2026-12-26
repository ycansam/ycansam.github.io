const TOTAL_NUMEROS = 100000;
const PRECIO_DECIMO = 20;
const RETORNO = 0.7;
const UNIFORME_DESDE = 1985; // 100.000 números por serie documentados desde este año
const CLAVE_SORTEOS = 'loteria.nino.sorteos';
const NOTA_ANTERIORES = 'De los anteriores no está documentado cuántos números se emitían.';
const PREMIOS = [
  { nombre: '1º', numeros: 1, euros: 200000 },
  { nombre: '2º', numeros: 1, euros: 75000 },
  { nombre: '3º', numeros: 1, euros: 25000 },
  { nombre: 'Aproximación al 1º', numeros: 2, euros: 1200 },
  { nombre: 'Aproximación al 2º', numeros: 2, euros: 610 },
  { nombre: 'Extracciones de 4 cifras', numeros: 20, euros: 350 },
];

// Bombos múltiples: cada premio se extrae por separado. 1º y 2º con aproximaciones,
// 3º solo, y dos terminaciones distintas de 4 cifras.
const probAlgunPremio = (M) => 1 - (1 - 3 / M) ** 2 * (1 - 1 / M) * (1 - 2 / 10000);

// Probabilidad, por décimo y sorteo, de cada premio por terminación (M = 100.000).
const PREMIOS_TERMINACION = [
  ['Extracciones de 4 cifras', 1 - (1 - 1 / 10000) ** 2, 350],
  ['Extracciones de 3 cifras', 1 - 0.999 ** 14, 100],
  ['Extracciones de 2 cifras', 1 - 0.99 ** 5, 40],
  ['Dos últimas cifras del 1º', 999 / 100000, 100],
  ['Tres últimas cifras del 1º', 99 / 100000, 100],
  ['Tres últimas cifras del 2º', 99 / 100000, 100],
  ['Centena del 1º', 99 / 100000, 100],
  ['Centena del 2º', 99 / 100000, 100],
  ['Centena del 3º', 99 / 100000, 100],
  ['Reintegro (tres cifras distintas)', 0.3, 20],
];
// Aproximada: supone independencia entre categorías.
const probCobrarAlgo = () => 1 - 0.7 * 0.999 ** 2 * 0.99801 * 0.99 ** 5 * 0.999 ** 14 * 0.9999 ** 2;

const APARTADOS_PROPIOS = [
  { titulo: '6. Terminaciones', pintar: (d) => apartadoTerminaciones(d) },
  { titulo: '7. Repeticiones y consecutividad', pintar: () => apartadoRepeticiones() },
  { titulo: '8. Cifras en las extracciones', pintar: () => apartadoExtracciones() },
];
