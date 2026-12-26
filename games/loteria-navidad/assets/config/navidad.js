const TOTAL_NUMEROS = 100000;
const PRECIO_DECIMO = 20;
const RETORNO = 0.7;
const CLAVE_SORTEOS = 'loteria.sorteos';
const TERMINACIONES = []; // [año, cifras finales]; Navidad no tiene extracciones
const NOTA_ANTERIORES = 'Los anteriores salieron de bombos más pequeños.';
const UNIFORME_DESDE = 2011; // primer sorteo con TOTAL_NUMEROS en el bombo
const APARTADOS_PROPIOS = []; // apartados extra del informe
const PREMIOS = [
  { nombre: '1º (el Gordo)', numeros: 1, euros: 400000 },
  { nombre: '2º', numeros: 1, euros: 125000 },
  { nombre: '3º', numeros: 1, euros: 50000 },
  { nombre: 'Un 4º', numeros: 2, euros: 20000 },
  { nombre: 'Un 5º', numeros: 8, euros: 6000 },
  { nombre: 'Aproximación al Gordo', numeros: 2, euros: 2000 },
  { nombre: 'Aproximación al 2º', numeros: 2, euros: 1250 },
  { nombre: 'Aproximación al 3º', numeros: 2, euros: 960 },
];

// 13 premios directos sin reemplazo + aproximaciones (circulares) de los 3 primeros.
const probAlgunPremio = (M) => 1 - ((M - 4) * (M - 5) * (M - 13)) / (M * (M - 1) * (M - 2));
