// Listado de todos los premios con el mismo cálculo que el informe.
const premios = HISTORICO.concat(almacenSorteos.todos());
const analisis = crearAnalisis(premios);
const filasHistorico = premios.map(([anio, categoria, numero]) => {
  const resultado = analisis.puntuar(numero);
  return { anio, categoria, numero, ...resultado, veces: analisis.apariciones.get(numero).length };
});

const media = (lista, leer) => lista.reduce((s, x) => s + leer(x), 0) / lista.length;

function mediana(valores) {
  const v = [...valores].sort((a, b) => a - b), m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

// Con sorteo uniforme, la puntuación de los premiados debería promediar 50.
function resumenGrupo(nombre, lista) {
  const n = lista.length;
  const cuota = (etiqueta) => porcentaje(lista.filter((x) => clasificar(x.rareza) === etiqueta).length / n);
  return [nombre, entero(n), decimal(media(lista, (x) => x.puntuacion)),
    decimal(mediana(lista.map((x) => x.puntuacion))),
    porcentaje(media(lista, (x) => x.supera)),
    porcentaje(mediana(lista.map((x) => x.supera))),
    cuota('habitual'), cuota('poco habitual'), cuota('extremadamente poco habitual')];
}

function universoPorEtiqueta() {
  const cuentas = {};
  for (const perfil of UNIVERSO.perfiles) {
    const n = UNIVERSO.clases.get(claseEstructura(perfil));
    cuentas[n] = (cuentas[n] ?? 0) + 1;
  }
  let acumulado = 0;
  const reparto = {};
  for (const [tamano, numeros] of Object.entries(cuentas).sort((a, b) => a[0] - b[0])) {
    acumulado += numeros;
    const etiqueta = clasificar(acumulado / TOTAL_NUMEROS);
    reparto[etiqueta] = (reparto[etiqueta] ?? 0) + numeros / TOTAL_NUMEROS;
  }
  return reparto;
}

function pintarConclusion() {
  const reparto = universoPorEtiqueta();
  const antes = filasHistorico.filter((x) => x.anio < UNIFORME_DESDE);
  const despues = filasHistorico.filter((x) => x.anio >= UNIFORME_DESDE);
  const universo = UNIVERSO.numeros.map(analisis.puntuar);
  const repetidos = filasHistorico.filter((x) => x.veces > 1).length;
  $('conclusion').innerHTML = seccion('Conclusión',
    tabla(['Grupo', 'Premios', 'Puntuación media', 'Puntuación mediana', 'Supera al (media)', 'Supera al (mediana)', 'Habituales', 'Poco habituales', 'Extremadamente raros'], [
      resumenGrupo('Todos los premios', filasHistorico),
      resumenGrupo(`Antes de ${UNIFORME_DESDE}`, antes),
      resumenGrupo(`Desde ${UNIFORME_DESDE}`, despues),
      ['Los 100.000 números (lo esperado por azar)', entero(TOTAL_NUMEROS), '50', decimal(mediana(universo.map((x) => x.puntuacion))),
        porcentaje(media(universo, (x) => x.supera)), porcentaje(mediana(universo.map((x) => x.supera))), porcentaje(reparto.habitual),
        porcentaje(reparto['poco habitual']), porcentaje(reparto['extremadamente poco habitual'])],
    ]) +
    `<p>${entero(repetidos)} premios corresponden a números que han salido más de una vez.</p>` +
    `<p>El índice se calcula con los premios desde ${UNIFORME_DESDE}, así que la media de ese grupo no sirve como prueba: se está puntuando con sus propios datos. Los anteriores salieron de bombos más pequeños. Ninguna de estas cifras cambia la probabilidad de un número.</p>`);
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
