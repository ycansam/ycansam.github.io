const esNumero = (t) => /^\d{5}$/.test(t);
// Los 45 números que difieren en una sola cifra.
const vecinos = (texto) => [...texto].flatMap((c, i) => [...'0123456789'].filter((x) => x !== c).map((x) => Number(texto.slice(0, i) + x + texto.slice(i + 1))));

function fichaNumero(d, n) {
  const f = d.ranking.fila(n), p = UNIVERSO.perfiles[n];
  return [f.numero, entero(f.veces), `${entero(f.posicion)}º`, decimal(f.diferencia, 2), porcentaje(f.percentil),
    `${p.patron}, suma ${p.suma}, ${p.pares} pares, ${p.altas} altas, ${p.simetria}`, decimal(d.puntos.total[n]), porcentaje(d.puntos.global(n))];
}
const CABECERA_FICHA = ['Número', 'Veces', 'Posición', 'Diferencia', 'Percentil', 'Estructura', 'Puntuación', 'Puntúa igual o más que'];

function crearBuscador(d, pedirHistorial) {
  const contenedor = salida('buscador');
  contenedor.innerHTML = `<div class="formulario"><label>Número <input class="formulario__campo" data-buscar inputmode="numeric" maxlength="5"></label></div><div data-ficha></div>`;
  const campo = contenedor.querySelector('[data-buscar]'), ficha = contenedor.querySelector('[data-ficha]');
  const buscar = () => {
    const texto = campo.value.trim();
    if (!esNumero(texto)) { ficha.innerHTML = '<p>Escribe las 5 cifras.</p>'; return; }
    const n = Number(texto), parecidos = vecinos(texto);
    const media = parecidos.reduce((s, x) => s + d.resultado.veces[x], 0) / parecidos.length;
    const otros = [...new Set([Number([...texto].reverse().join('')), (n + 99999) % 100000, (n + 1) % 100000])];
    ficha.innerHTML = tabla(CABECERA_FICHA, [fichaNumero(d, n)]) +
      `<h3>Comparación con números similares</h3><p>Los 45 que difieren en una cifra han salido de media ${decimal(media)} veces; este, ${entero(d.resultado.veces[n])}.</p>` +
      tabla(CABECERA_FICHA, otros.map((x) => fichaNumero(d, x))) +
      `<details><summary>Los 45 números parecidos</summary>${tabla(['Número', 'Veces'], parecidos.map((x) => [cinco(x), entero(d.resultado.veces[x])]))}</details>` +
      '<h3>Historial en la simulación</h3><p data-historial>Calculando…</p>';
    pedirHistorial(n);
  };
  campo.addEventListener('input', buscar);
  if (d.seguido !== null) { campo.value = cinco(d.seguido); buscar(); }
  return {
    historial({ numero, posiciones }) {
      const destino = ficha.querySelector('[data-historial]');
      if (!destino || Number(campo.value) !== numero) return;
      destino.innerHTML = posiciones.length
        ? `Salió en los sorteos: ${posiciones.map((s, i) => `${entero(s)}${i ? ` (+${entero(s - posiciones[i - 1])})` : ''}`).join(', ')}.`
        : 'No salió en ningún sorteo de esta simulación.';
    },
  };
}

function crearComparador(d) {
  const contenedor = salida('comparador');
  contenedor.innerHTML = `<div class="formulario"><label>De 2 a 5 números, separados por espacios <input data-varios></label></div><div data-resultado></div>`;
  contenedor.querySelector('[data-varios]').addEventListener('input', (e) => {
    const numeros = (e.target.value.match(/\b\d{5}\b/g) ?? []).slice(0, 5);
    contenedor.querySelector('[data-resultado]').innerHTML = numeros.length >= 2
      ? tabla(CABECERA_FICHA, numeros.map((t) => fichaNumero(d, Number(t)))) + '<p>Los tres, los cinco o los que sean tienen la misma probabilidad en el siguiente sorteo.</p>' : '';
  });
}
