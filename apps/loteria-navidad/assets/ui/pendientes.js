// Vista de «Sin salir».
const todos = () => HISTORICO.concat(almacenSorteos.todos());

const CIFRAS = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

// Casilla coloreada: oscuro = lo que más ha salido entre `grupo`, claro = lo que menos.
function celda(veces, grupo, texto) {
  const minimo = Math.min(...grupo);
  const tono = (veces - minimo) / Math.max(1, Math.max(...grupo) - minimo);
  return `<td class="${tono > 0.5 ? 'cifras__oscura' : ''}" style="--tono:${Math.round(tono * 100)}">${texto}</td>`;
}

const rejilla = (cabecera, filas, clase = '') =>
  `<div class="tabla-contenedor"><table class="cifras ${clase}"><tr>${cabecera.map((c) => `<th>${c}</th>`).join('')}</tr>` +
  `${filas.map((f) => `<tr>${f}</tr>`).join('')}</table></div>`;

function pintarCifras(ventana) {
  const parte = (veces) => `${veces}<small>${decimal((veces / ventana.numeros.length) * 100)} %</small>`;
  const filas = CIFRAS.map((cifra) => `<th>${cifra}</th>` +
    POSICIONES.map((_, i) => celda(ventana.cifras[i][cifra], ventana.cifras[i], parte(ventana.cifras[i][cifra]))).join(''));
  return seccion('Cuántas veces ha salido cada cifra',
    '<p>En cada casilla, las veces que ha salido y qué parte de los premios es. Oscuro: lo que más ha salido. Claro: lo que menos.</p>' +
    rejilla(['Cifra', ...POSICIONES], filas));
}

// Índice de atraso de las dos terminaciones que más pesan en la fórmula.
function pintarAtraso(ventana) {
  const [ultima, dos] = [1, 2].map((largo) => {
    const { veces } = ventana.terminaciones[largo - 1];
    return Array.from({ length: 10 ** largo }, (_, n) => veces.get(String(n).padStart(largo, '0')) ?? 0);
  });
  const reparto = repartoPorFalta(ultima);
  const unidades = CIFRAS.map((c) => celda(ultima[c], ultima, `${decimal(reparto[c])} %<small>${ultima[c]} veces</small>`)).join('');
  const pares = CIFRAS.map((decena) => `<th>${decena}</th>` +
    CIFRAS.map((unidad) => celda(dos[decena * 10 + unidad], dos, `${decena}${unidad}<small>${dos[decena * 10 + unidad]}</small>`)).join(''));
  return seccion('Índice de atraso de la última cifra (%)',
    '<p>Suma 100 y se lleva más la cifra que menos veces ha cerrado un premio. No es la probabilidad del sorteo, que es un 10 % para todas.</p>' +
    rejilla(CIFRAS, [unidades], 'cifras--pares')) +
    seccion('Las dos últimas cifras',
      '<p>Fila: la decena. Columna: la unidad. Debajo de cada terminación, las veces que ha salido. Cuanto más clara, más atrasada.</p>' +
      rejilla(['', ...CIFRAS], pares, 'cifras--pares'));
}

function pintarFinales(ventana) {
  const filas = NIVELES.map((nombre, i) => {
    const total = 10 ** (i + 1);
    const salidos = ventana.terminaciones[i].veces.size;
    return [nombre, `${entero(salidos)} de ${entero(total)}`, entero(total - salidos), entero(100000 / total),
      `${decimal(PESOS[i] * 100, 3)} %`];
  });
  return seccion('Terminaciones y su peso en la fórmula',
    tabla(['Terminación', 'Han salido', 'Sin salir', 'Números que la comparten', 'Peso'], filas));
}

function pintarMejores(premios, ventana) {
  const mejores = mejoresPendientes(premios, ventana, 20);
  const enlace = (n) => `<a href="index.html?numero=${n}">${n}</a>`;
  return seccion('Números elegidos',
    `<p class="puntuacion">${enlace(mejores[0].numero)} · ${enlace(mejores[1].numero)}</p>` +
    '<p>Ninguno ha tenido premio en el histórico. Puntúan más las terminaciones que menos han salido, sobre todo la última cifra. No es una probabilidad.</p>' +
    tabla(['Puesto', 'Número', 'Puntuación (0 a 100)'],
      mejores.map((m, i) => [i + 1, enlace(m.numero), decimal(m.puntos)])));
}

function pintarComprobacion(premios, tamano) {
  const comparables = premios.filter(([anio]) => anio >= UNIFORME_DESDE);
  const filas = comprobarRegla(comparables, tamano).map((r) => [r.nivel, entero(r.total),
    porcentaje(r.aciertos / r.total), porcentaje(r.esperados / r.total)]);
  return seccion('¿Acierta la regla?',
    `<p>Para cada sorteo pasado se miran solo los anteriores (${Number.isFinite(tamano) ? `hasta ${tamano}, ` : ''}desde ${UNIFORME_DESDE}), se toman las terminaciones que menos habían salido y se cuenta cuántas veces salieron después.</p>` +
    tabla(['Terminación', 'Premios comprobados', 'Salieron las «frías»', 'Lo esperado por puro azar'], filas) +
    '<p>Si las dos últimas columnas se parecen, haber estado sin salir no ayuda a salir.</p>');
}

// Resultado guardado de tools/simular_estrategias.mjs (no depende del filtro de arriba).
function pintarSimulacion() {
  const { sorteos, ventana, precio, categorias, formula, aleatorio } = SIMULACION;
  const gastado = sorteos * precio;
  const cada = (n) => `${decimal((n / sorteos) * 100, 2)} %`;
  const resumen = [
    ['Probabilidad de que te toque algo', cada(formula.conPremio), cada(aleatorio.conPremio)],
    ['Probabilidad de cobrar más de lo que cuesta', cada(formula.conGanancia), cada(aleatorio.conGanancia)],
    ['Premios conseguidos', entero(formula.premios), entero(aleatorio.premios)],
    ['Dinero cobrado', `${entero(formula.euros)} €`, `${entero(aleatorio.euros)} €`],
    ['Recuperado de lo gastado', cada(formula.euros / precio), cada(aleatorio.euros / precio)],
  ];
  const filas = categorias.map((c, i) =>
    [c.nombre, entero(formula.porCategoria[i]), entero(aleatorio.porCategoria[i]), entero(c.esperados)]);
  return seccion('Simulación: la fórmula contra elegir al azar',
    `<p>${entero(sorteos)} sorteos con un décimo de ${precio} € en cada uno (${entero(gastado)} € gastados). ` +
    `La fórmula cambia de número según los ${ventana} sorteos anteriores. Los dos juegan los mismos sorteos.</p>` +
    tabla(['', 'Fórmula', 'Al azar'], resumen) +
    tabla(['Premio', 'Fórmula', 'Al azar', 'Lo esperado por probabilidad'], filas));
}

function pintar() {
  const premios = todos();
  const tamano = Number($('ventana').value);
  const anios = aniosDe(premios).slice(-tamano);
  const ventana = analizarVentana(premios, anios);
  $('base').textContent = `Sorteos de ${anios[0]} a ${anios[anios.length - 1]}: ${entero(ventana.numeros.length)} premios. ` +
    'Antes de 2007 solo consta el Gordo' +
    (anios[0] < UNIFORME_DESDE ? ` y antes de ${UNIFORME_DESDE} había menos números en el bombo, así que las decenas de millar altas salen menos.` : '.');
  $('resultado').innerHTML = pintarCifras(ventana) + pintarAtraso(ventana) + pintarMejores(premios, ventana) +
    pintarFinales(ventana) + pintarComprobacion(premios, tamano) + pintarSimulacion();
}

$('ventana').addEventListener('change', pintar);
pintar();
