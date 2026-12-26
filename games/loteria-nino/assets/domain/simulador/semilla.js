const SECUENCIA_SORTEOS = 54;
const SECUENCIA_PREMIOS = 55;

// Semilla decimal entre 0 y 2^64 - 1; null si no es válida.
function leerSemilla(texto) {
  if (!/^\d{1,20}$/.test(texto)) return null;
  const valor = BigInt(texto);
  if (valor >= 1n << 64n) return null;
  return { texto, hi: Number(valor >> 32n), lo: Number(valor & 0xffffffffn) };
}

// Web Crypto solo elige la semilla; los sorteos los genera PCG32.
function semillaAleatoria() {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2));
  return ((BigInt(a) << 32n) | BigInt(b)).toString();
}
