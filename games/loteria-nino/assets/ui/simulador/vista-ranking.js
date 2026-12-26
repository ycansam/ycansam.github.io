const POR_PAGINA = 100;

function crearVistaRanking(d) {
  const { ranking, puntos } = d;
  const listas = { ...ranking.listas, 'Mejor perfil estructural (puntuación)': () => puntos.porEstructura };
  const estado = { lista: Object.keys(listas)[0], pagina: 0, columna: null, sentido: 1, numeros: null };
  const columnas = [['Posición', (f) => f.posicion, (f) => `${entero(f.posicion)}${f.empatados > 1 ? ` (empate de ${entero(f.empatados)})` : ''}`],
    ['Número', (f) => f.n, (f) => f.numero], ['Veces', (f) => f.veces, (f) => entero(f.veces)],
    ['Frecuencia', (f) => f.frecuencia, (f) => porcentaje(f.frecuencia)], ['Diferencia', (f) => f.diferencia, (f) => decimal(f.diferencia, 2)],
    ['Desviación (z)', (f) => f.z, (f) => decimal(f.z, 2)], ['Percentil', (f) => f.percentil, (f) => porcentaje(f.percentil)],
    ['Estructura', (f) => puntos.estructura[f.n], (f) => decimal(puntos.estructura[f.n])],
    ['Puntuación', (f) => puntos.total[f.n], (f) => decimal(puntos.total[f.n])]];
  const contenedor = salida('ranking');
  contenedor.innerHTML = `<div class="formulario"><label>Clasificación <select data-lista>${Object.keys(listas).map((n) => `<option>${n}</option>`).join('')}</select></label>
    <button type="button" data-mover="-1">← Anterior</button><button type="button" data-mover="1">Siguiente →</button></div>
    <p>La puntuación (mitad frecuencia simulada, mitad estructura) no es una probabilidad de ganar. La estructura no depende de la simulación.</p>
    <div data-tabla></div>`;

  const pintar = () => {
    estado.numeros ??= listas[estado.lista]();
    let numeros = estado.numeros;
    if (estado.columna !== null) {
      const leer = columnas[estado.columna][1];
      const claves = new Map(numeros.map((n) => [n, leer(ranking.fila(n))]));
      numeros = [...numeros].sort((a, b) => estado.sentido * (claves.get(a) - claves.get(b)) || a - b);
    }
    const paginas = Math.max(1, Math.ceil(numeros.length / POR_PAGINA));
    estado.pagina = Math.min(Math.max(estado.pagina, 0), paginas - 1);
    const visibles = numeros.slice(estado.pagina * POR_PAGINA, (estado.pagina + 1) * POR_PAGINA).map(ranking.fila);
    const cabecera = columnas.map(([t], i) => `<button type="button" class="tabla__orden" data-columna="${i}">${t}${estado.columna === i ? (estado.sentido > 0 ? ' ▲' : ' ▼') : ''}</button>`);
    contenedor.querySelector('[data-tabla]').innerHTML = numeros.length
      ? `<p>${entero(numeros.length)} números · página ${estado.pagina + 1} de ${entero(paginas)}</p>` +
        tabla(cabecera, visibles.map((f) => columnas.map(([, , celda]) => celda(f))))
      : `<p>Ninguno. ${estado.lista === 'No han salido nunca' ? `Esperados por azar: ${decimal(ranking.total * Math.exp(-ranking.esperado), 2)}.` : ''}</p>`;
  };
  contenedor.onchange = (e) => {
    if (!e.target.matches('[data-lista]')) return;
    Object.assign(estado, { lista: e.target.value, pagina: 0, columna: null, numeros: null });
    pintar();
  };
  contenedor.onclick = (e) => {
    const mover = e.target.closest('[data-mover]'), columna = e.target.closest('[data-columna]');
    if (mover) estado.pagina += Number(mover.dataset.mover);
    else if (columna) {
      const i = Number(columna.dataset.columna);
      estado.sentido = estado.columna === i ? -estado.sentido : -1;
      Object.assign(estado, { columna: i, pagina: 0 });
    } else return;
    pintar();
  };
  pintar();
}
