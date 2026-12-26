// Simula sorteos y lleva los contadores. Autocontenida (se copia al Worker).
function crearMotor({ hi, lo, sorteos, total, seguido, secuencia }) {
  const ANCHO = 10000, TRAMOS = 200;
  const azar = crearPcg32(hi, lo, 0, secuencia);
  const veces = new Uint32Array(total), ultimo = new Uint32Array(total), mayorHueco = new Uint32Array(total);
  const histograma = new Uint32Array(TRAMOS + 1);
  const marcas = [...new Set(Array.from({ length: 100 }, (_, i) => Math.ceil(((i + 1) * sorteos) / 100)))];
  const hitos = [];
  let hechos = 0, anterior = -1, racha = 1, siguienteMarca = 0;
  let seguidos = 0, rachaMaxima = { largo: 1, numero: -1 };
  let mayor = { intervalo: 0, numero: -1, desde: 0, hasta: 0 };

  const anotarHito = () => {
    let min = Infinity, max = 0, suma = 0;
    const esperado = hechos / total;
    for (let n = 0; n < total; n++) {
      const v = veces[n];
      if (v < min) min = v;
      if (v > max) max = v;
      suma += (v - esperado) * (v - esperado);
    }
    hitos.push({ sorteos: hechos, min, max, ji: suma / esperado, seguido: seguido === null ? null : veces[seguido] });
  };

  return {
    avanzar(cuantos) {
      const fin = Math.min(sorteos, hechos + cuantos);
      while (hechos < fin) {
        const n = azar.entero(total);
        hechos++;
        if (ultimo[n] > 0) {
          const intervalo = hechos - ultimo[n];
          histograma[Math.min(Math.floor((intervalo - 1) / ANCHO), TRAMOS)]++;
          if (intervalo > mayorHueco[n]) mayorHueco[n] = intervalo;
          if (intervalo > mayor.intervalo) mayor = { intervalo, numero: n, desde: ultimo[n], hasta: hechos };
        }
        if (n === anterior) {
          seguidos++;
          racha++;
          if (racha > rachaMaxima.largo) rachaMaxima = { largo: racha, numero: n };
        } else racha = 1;
        anterior = n;
        veces[n]++;
        ultimo[n] = hechos;
        if (hechos === marcas[siguienteMarca]) { anotarHito(); siguienteMarca++; }
      }
      return hechos;
    },
    resultado: () => ({ sorteos: hechos, total, veces, ultimo, mayorHueco, histograma, anchoTramo: ANCHO,
      mayor, seguidos, rachaMaxima, hitos, rechazos: azar.rechazos() }),
    hitos: () => hitos,
  };
}

// Repite la misma semilla para listar en qué sorteos salió un número.
function buscarApariciones({ hi, lo, sorteos, total, secuencia }, numero) {
  const azar = crearPcg32(hi, lo, 0, secuencia);
  const posiciones = [];
  for (let i = 1; i <= sorteos; i++) if (azar.entero(total) === numero) posiciones.push(i);
  return posiciones;
}
