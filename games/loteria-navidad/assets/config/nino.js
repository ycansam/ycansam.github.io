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
