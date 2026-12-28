// Enumeración exacta de los 100.000 números: cuántos comparten cada valor de cada rasgo.
function contarRasgos(perfiles) {
  return RASGOS.map(([, leer]) => {
    const cuenta = new Map();
    for (const p of perfiles) {
      const v = leer(p);
      cuenta.set(v, (cuenta.get(v) ?? 0) + 1);
    }
    return cuenta;
  });
}

const UNIVERSO = (() => {
  const numeros = Array.from({ length: TOTAL_NUMEROS }, (_, i) => String(i).padStart(5, '0'));
  const perfiles = numeros.map(perfilar);
  const clases = new Map();
  for (const p of perfiles) {
    const c = claseEstructura(p);
    clases.set(c, (clases.get(c) ?? 0) + 1);
  }
  return { numeros, perfiles, clases, rasgos: contarRasgos(perfiles) };
})();
