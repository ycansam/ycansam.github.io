// Une configuración, motor y vistas.
montarPlantilla($('simulador'));
let ejecucion = null, buscador = null, marcaTiempo = 0;

const transcurrido = () => ejecucion.acumulado + (ejecucion.estado === 'ejecutando' ? (performance.now() - marcaTiempo) / 1000 : 0);
const botones = { iniciar: ['lista', 'terminada', 'error'], pausar: ['ejecutando'], reanudar: ['pausada'], reiniciar: ['ejecutando', 'pausada', 'terminada', 'error'], repetir: ['terminada', 'error'] };

function cambiarEstado(estado, texto) {
  if (ejecucion) ejecucion.estado = estado;
  for (const [accion, permitidos] of Object.entries(botones)) document.querySelector(`[data-accion="${accion}"]`).disabled = !permitidos.includes(estado);
  if (texto) $('estado').textContent = texto;
}

const ejecutor = crearEjecutor({
  alProgresar({ hechos }) {
    if (ejecucion.estado !== 'ejecutando') return;
    const total = ejecucion.config.sorteos, segundos = transcurrido(), velocidad = hechos / segundos;
    $('progreso').value = hechos / total;
    $('estado').textContent = `Ejecutando · ${porcentaje(hechos / total)} · ${entero(hechos)} de ${entero(total)} · ${decimal(segundos)} s · ${entero(velocidad)} sorteos/s · quedan ~${decimal((total - hechos) / velocidad)} s`;
  },
  alTerminar(resultado) {
    const segundos = transcurrido();
    $('progreso').value = 1;
    cambiarEstado('terminada', `Terminado: ${entero(resultado.sorteos)} sorteos en ${decimal(segundos, 2)} s. Preparando resultados…`);
    setTimeout(() => mostrar(resultado, segundos), 30);
  },
  alHistorial: (m) => buscador?.historial(m),
  alFallar: (mensaje) => cambiarEstado('error', `Error: ${mensaje}`),
});

function mostrar(resultado, segundos) {
  const d = { resultado, segundos, semilla: ejecucion.semilla, seguido: ejecucion.config.seguido, conWorker: ejecucion.conWorker };
  d.ranking = crearRanking(resultado.veces, resultado.sorteos);
  d.estructuras = analizarEstructuras(resultado.veces, resultado.sorteos);
  d.digitos = analizarDigitos(resultado.veces);
  d.intervalos = analizarIntervalos(resultado);
  d.contrastes = contrastarSimulacion(resultado, d.digitos, d.estructuras);
  d.puntos = puntuarNumeros(d.ranking);
  d.pruebas = probarSimulacion(resultado, ejecucion.config);
  pintarPanel(d);
  pintarComparacion(d);
  crearVistaRanking(d);
  pintarEstadisticas(d);
  pintarEstructuras(d);
  buscador = crearBuscador(d, ejecutor.historial);
  crearComparador(d);
  crearVistaExportar(d);
  $('estado').textContent = `Terminado: ${entero(resultado.sorteos)} sorteos en ${decimal(segundos, 2)} s (semilla ${d.semilla.texto}).`;
}

function iniciar(repetir) {
  let semilla = repetir ? ejecucion.semilla : null, sorteos = repetir ? ejecucion.config.sorteos : Math.floor(Number($('sorteos').value));
  const texto = $('numero').value.trim();
  semilla ??= leerSemilla(semillaAleatoria());
  if (!(sorteos >= 1 && sorteos <= 1e8) || (texto && !esNumero(texto))) {
    $('estado').textContent = 'Revisa los datos: entre 1 y 100.000.000 sorteos y un número de 5 cifras.';
    return;
  }
  const config = { hi: semilla.hi, lo: semilla.lo, sorteos, total: TOTAL_NUMEROS, seguido: texto ? Number(texto) : null, secuencia: SECUENCIA_SORTEOS };
  ejecucion = { config, semilla, acumulado: 0, estado: 'ejecutando' };
  marcaTiempo = performance.now();
  $('progreso').value = 0;
  ejecucion.conWorker = ejecutor.iniciar(config);
  cambiarEstado('ejecutando', 'Ejecutando…');
}

const ACCIONES = {
  iniciar: () => iniciar(false),
  repetir: () => iniciar(true),
  pausar() { ejecucion.acumulado = transcurrido(); ejecutor.pausar(); cambiarEstado('pausada', 'En pausa.'); },
  reanudar() { marcaTiempo = performance.now(); cambiarEstado('ejecutando', 'Ejecutando…'); ejecutor.reanudar(); },
  reiniciar() {
    ejecutor.cancelar();
    ejecucion = null;
    montarPlantilla($('simulador'));
    preparar();
  },
};

function preparar() {
  cambiarEstado('lista');
}

$('simulador').addEventListener('click', (e) => {
  const boton = e.target.closest('[data-accion]');
  if (boton) ACCIONES[boton.dataset.accion]();
});
preparar();
