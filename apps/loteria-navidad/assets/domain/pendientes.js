// Puntúa números según las terminaciones que menos han salido en una ventana de sorteos. No es una probabilidad.
const POSICIONES = ['Decenas de millar', 'Millares', 'Centenas', 'Decenas', 'Unidades'];
const MINIMO_PREVIOS = 5;
// Terminaciones de 1 a 5 cifras. Cada una pesa según cuántos números la comparten (10.000, 1.000, 100, 10 y 1).
const NIVELES = ['Última cifra', 'Dos últimas', 'Tres últimas', 'Cuatro últimas', 'El número entero'];
const PESOS = [10000, 1000, 100, 10, 1].map((p) => p / 11111);

// premios: [[año, categoría, número]]. Devuelve los años ordenados de antiguo a reciente.
const aniosDe = (premios) => [...new Set(premios.map(([anio]) => anio))].sort((a, b) => a - b);

function analizarVentana(premios, anios) {
  const dentro = new Set(anios);
  const numeros = premios.filter(([anio]) => dentro.has(anio)).map(([, , numero]) => numero);
  const cifras = POSICIONES.map(() => Array(10).fill(0));
  for (const numero of numeros) for (let i = 0; i < 5; i++) cifras[i][Number(numero[i])]++;
  const terminaciones = NIVELES.map((_, i) => {
    const veces = new Map();
    for (const n of numeros) veces.set(n.slice(4 - i), (veces.get(n.slice(4 - i)) ?? 0) + 1);
    return { veces, maximo: Math.max(1, ...veces.values()) };
  });
  return { numeros, cifras, terminaciones };
}

// Reparte 100 entre las diez cifras de una posición: cuanto menos ha salido, más le toca.
function repartoPorFalta(veces) {
  const techo = Math.max(...veces) + 1;
  const falta = veces.map((v) => techo - v);
  const total = falta.reduce((a, b) => a + b, 0);
  return falta.map((f) => (f / total) * 100);
}

// 0 a 100: cuánto le falta por salir a cada terminación del número, con el peso de su nivel.
function puntuarPendiente(numero, ventana) {
  return 100 * ventana.terminaciones.reduce((suma, { veces, maximo }, i) =>
    suma + PESOS[i] * (1 - (veces.get(numero.slice(4 - i)) ?? 0) / maximo), 0);
}

// Desempate fijo que reparte los números en lugar de ordenarlos de menor a mayor.
const mezcla = (i) => Math.imul(i + 1, 2654435761) >>> 0;

// Mejores números que nunca han tenido premio; como mucho uno por terminación de 3 cifras.
function mejoresPendientes(premios, ventana, cuantos) {
  const premiados = new Set(premios.map(([, , numero]) => numero));
  const candidatos = [];
  for (let i = 0; i < 100000; i++) {
    const numero = String(i).padStart(5, '0');
    if (!premiados.has(numero)) candidatos.push({ numero, puntos: puntuarPendiente(numero, ventana), orden: mezcla(i) });
  }
  candidatos.sort((a, b) => b.puntos - a.puntos || a.orden - b.orden);
  const finales = new Set();
  return candidatos.filter((c) => !finales.has(c.numero.slice(2)) && finales.add(c.numero.slice(2))).slice(0, cuantos);
}

// Para cada sorteo pasado: ¿salieron más las terminaciones que menos habían salido antes? Frente al azar.
function comprobarRegla(premios, tamano) {
  const anios = aniosDe(premios);
  const resultado = NIVELES.slice(0, 3).map((nivel) => ({ nivel, aciertos: 0, esperados: 0, total: 0 }));
  for (let t = MINIMO_PREVIOS; t < anios.length; t++) {
    const previa = analizarVentana(premios, anios.slice(Math.max(0, t - tamano), t));
    const reales = premios.filter(([anio]) => anio === anios[t]).map(([, , numero]) => numero);
    resultado.forEach((r, i) => {
      const { veces } = previa.terminaciones[i];
      const posibles = 10 ** (i + 1);
      const minimo = veces.size < posibles ? 0 : Math.min(...veces.values());
      const frias = minimo === 0 ? posibles - veces.size : [...veces.values()].filter((v) => v === minimo).length;
      r.aciertos += reales.filter((n) => (veces.get(n.slice(4 - i)) ?? 0) === minimo).length;
      r.esperados += (reales.length * frias) / posibles;
      r.total += reales.length;
    });
  }
  return resultado;
}
