// Estructura de secciones de la página.
const SECCIONES = [['panel', 'Panel principal'], ['config', 'Configuración'], ['ejecucion', 'Ejecución'], ['ranking', 'Ranking'],
  ['estadisticas', 'Estadísticas'], ['estructuras', 'Estructuras'], ['buscador', 'Buscador'], ['comparador', 'Comparador'], ['exportar', 'Exportación']];

const CONTENIDO = {
  panel: '<div data-salida="panel"><p>Todavía no hay resultados. Pulsa «Iniciar».</p></div><div id="comparacion"></div>',
  config: `<div class="formulario">
    <label>Sorteos <input id="sorteos" type="number" min="1" max="100000000" value="10000000"></label>
    <label>Tu número <input class="formulario__campo" id="numero" inputmode="numeric" maxlength="5" value="15640"></label></div>
    <p class="simulador__nota">Generador PCG32 (XSH-RR 64/32), secuencia 54, con muestreo por rechazo. En cada «Iniciar» la semilla se elige al azar; «Repetir» vuelve a usar la última.</p>`,
  ejecucion: `<div class="formulario">${[['iniciar', 'Iniciar'], ['pausar', 'Pausar'], ['reanudar', 'Reanudar'], ['reiniciar', 'Reiniciar'], ['repetir', 'Repetir']]
    .map(([id, texto]) => `<button type="button" data-accion="${id}">${texto}</button>`).join('')}</div>
    <progress class="simulador__progreso" id="progreso" max="1" value="0"></progress><p id="estado" aria-live="polite">Lista para empezar.</p>`,
};

function montarPlantilla(raiz) {
  raiz.innerHTML = `<nav class="menu simulador__indice">${SECCIONES.map(([id, t]) => `<a href="#s-${id}">${t}</a>`).join('')}</nav>` +
    SECCIONES.map(([id, titulo]) => `<section class="simulador__seccion" id="s-${id}"><h2>${titulo}</h2>${CONTENIDO[id] ?? `<div data-salida="${id}"><p>Disponible al terminar una simulación.</p></div>`}</section>`).join('');
}

const salida = (id) => document.querySelector(`[data-salida="${id}"]`);
const lienzo = (id) => `<canvas class="simulador__grafico" id="${id}"></canvas>`;
