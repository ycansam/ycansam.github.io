// PCG32 (XSH-RR 64/32, M.E. O'Neill, pcg-random.org) con dos mitades uint32.
// Autocontenida: su código se copia dentro del Web Worker.
function crearPcg32(semillaHi, semillaLo, secHi, secLo) {
  const MH = 0x5851f42d, ML = 0x4c957f2d;
  const incL = ((secLo << 1) | 1) >>> 0;
  const incH = ((secHi << 1) | (secLo >>> 31)) >>> 0;
  let h = 0, l = 0, rechazos = 0;
  // estado = estado * multiplicador + incremento (mod 2^64)
  const avanzar = () => {
    const a0 = l & 0xffff, a1 = l >>> 16, b0 = ML & 0xffff, b1 = ML >>> 16;
    const p00 = a0 * b0, p01 = a0 * b1, p10 = a1 * b0;
    const medio = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff);
    const bajo = (((medio & 0xffff) << 16) | (p00 & 0xffff)) >>> 0;
    const alto = (a1 * b1 + (p01 >>> 16) + (p10 >>> 16) + (medio >>> 16) + Math.imul(l, MH) + Math.imul(h, ML)) >>> 0;
    l = (bajo + incL) >>> 0;
    h = (alto + incH + (l < bajo ? 1 : 0)) >>> 0;
  };
  avanzar();
  const suma = (l + semillaLo) >>> 0;
  h = (h + semillaHi + (suma < l ? 1 : 0)) >>> 0;
  l = suma;
  avanzar();
  const siguiente = () => {
    const viejoH = h, viejoL = l;
    avanzar();
    const xh = (viejoH ^ (viejoH >>> 18)) >>> 0;
    const xl = (viejoL ^ ((viejoL >>> 18) | (viejoH << 14))) >>> 0;
    const x = ((xl >>> 27) | (xh << 5)) >>> 0;
    const giro = viejoH >>> 27;
    return ((x >>> giro) | (x << (-giro & 31))) >>> 0;
  };
  // Muestreo por rechazo: descarta los 2^32 % limite valores que sesgarían el módulo.
  const entero = (limite) => {
    const umbral = 4294967296 % limite;
    let r = siguiente();
    while (r < umbral) { rechazos++; r = siguiente(); }
    return r % limite;
  };
  return { siguiente, entero, rechazos: () => rechazos };
}
