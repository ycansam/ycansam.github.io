// Listado de todos los premios con el mismo cálculo que el informe.
const premios = HISTORICO.concat(almacenSorteos.todos());
const analisis = crearAnalisis(premios);
const filasHistorico = premios.map(([anio, categoria, numero]) => {
  const resultado = analisis.puntuar(numero);
  return { anio, categoria, numero, ...resultado, veces: analisis.apariciones.get(numero).length };
});

function pintarConclusion() {
  const antes = filasHistorico.filter((x) => x.anio < UNIFORME_DESDE);
  const despues = filasHistorico.filter((x) => x.anio >= UNIFORME_DESDE);
  const universo = UNIVERSO.numeros.map(analisis.puntuar);
  const repetidos = filasHistorico.filter((x) => x.veces > 1).length;
  $('conclusion').innerHTML = seccion('Conclusión',
    tabla(CABECERA_RESUMEN, [
      filaResumen('Todos los premios', filasHistorico),
      filaResumen(`Antes de ${UNIFORME_DESDE}`, antes),
      filaResumen(`Desde ${UNIFORME_DESDE}`, despues),
      filaResumen('Los 100.000 números (lo esperado por azar)', universo),
    ]) +
    `<p>${entero(repetidos)} premios corresponden a números que han salido más de una vez.</p>` +
    `<p>El índice se calcula con los premios desde ${UNIFORME_DESDE}, así que la media de ese grupo no sirve como prueba: se está puntuando con sus propios datos. ${NOTA_ANTERIORES} Ninguna de estas cifras cambia la probabilidad de un número.</p>`);
}

// Cada columna: título, valor por el que se ordena, celda y sentido inicial (1 ascendente).
const COLUMNAS = [
  ['Año', (x) => x.anio, (x) => x.anio, -1],
  ['Premio', (x) => parseInt(x.categoria, 10), (x) => x.categoria, 1],
  ['Número', (x) => Number(x.numero), (x) => `<a href="index.html?numero=${x.numero}">${x.numero}</a>`, 1],
  ['Puntuación', (x) => x.puntuacion, (x) => decimal(x.puntuacion), -1],
  ['Supera al', (x) => x.supera, (x) => porcentaje(x.supera), -1],
  ['Estructura', (x) => x.rareza, (x) => clasificar(x.rareza), 1],
  ['Veces que ha salido', (x) => x.veces, (x) => x.veces, -1],
];
const orden = { columna: 0, sentido: -1 };

const cabecera = ([titulo], i) => {
  const activa = i === orden.columna;
  const flecha = activa ? (orden.sentido > 0 ? ' ▲' : ' ▼') : '';
  return `<button type="button" class="tabla__orden" data-columna="${i}">${titulo}${flecha}</button>`;
};

function ordenarPor(columna) {
  orden.sentido = columna === orden.columna ? -orden.sentido : COLUMNAS[columna][3];
  orden.columna = columna;
  pintarListado();
}

function pintarListado() {
  const texto = $('buscar').value.trim();
  const desde = Number($('desde').value) || 0;
  const hasta = Number($('hasta').value) || Infinity;
  const categoria = $('filtro-categoria').value;
  const estructura = $('filtro-estructura').value;
  const leer = COLUMNAS[orden.columna][1];
  const visibles = filasHistorico
    .filter((x) => x.numero.includes(texto) && x.anio >= desde && x.anio <= hasta && (!categoria || x.categoria === categoria) &&
      (!estructura || clasificar(x.rareza) === estructura))
    .sort((a, b) => orden.sentido * (leer(a) - leer(b)) || b.anio - a.anio);
  $('cuantos').textContent = `${entero(visibles.length)} premios. Pulsa una columna para ordenar.`;
  $('listado').innerHTML = tabla(COLUMNAS.map(cabecera), visibles.map((x) => COLUMNAS.map(([, , celda]) => celda(x))));
}

for (const id of ['buscar', 'desde', 'hasta']) $(id).addEventListener('input', pintarListado);
for (const id of ['filtro-categoria', 'filtro-estructura']) $(id).addEventListener('change', pintarListado);
$('listado').addEventListener('click', (e) => {
  const boton = e.target.closest('[data-columna]');
  if (boton) ordenarPor(Number(boton.dataset.columna));
});
pintarConclusion();
pintarListado();
