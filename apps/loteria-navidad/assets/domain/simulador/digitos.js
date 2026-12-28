const FACTORIAL = [1, 1, 2, 6, 24, 120];

function analizarDigitos(veces) {
  const global = new Array(10).fill(0);
  const posicion = Array.from({ length: 5 }, () => new Array(10).fill(0));
  const parejas = Array.from({ length: 4 }, () => new Array(100).fill(0));
  const trios = Array.from({ length: 3 }, () => new Array(1000).fill(0));
  const combinaciones = new Map();
  veces.forEach((v, n) => {
    const texto = cinco(n);
    for (let i = 0; i < 5; i++) { global[texto[i]] += v; posicion[i][texto[i]] += v; }
    for (let i = 0; i < 4; i++) parejas[i][Number(texto.slice(i, i + 2))] += v;
    for (let i = 0; i < 3; i++) trios[i][Number(texto.slice(i, i + 3))] += v;
    const clave = [...texto].sort().join('');
    const grupo = combinaciones.get(clave) ?? { clave, apariciones: 0, ordenes: 0 };
    grupo.apariciones += v;
    grupo.ordenes++;
    combinaciones.set(clave, grupo);
  });
  return { global, posicion, parejas, trios, combinaciones: [...combinaciones.values()].sort((a, b) => b.apariciones - a.apariciones) };
}
