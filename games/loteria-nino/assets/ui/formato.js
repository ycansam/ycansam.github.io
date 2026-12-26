const $ = (id) => document.getElementById(id);
const entero = (n) => Math.round(n).toLocaleString('es-ES');
const decimal = (n, d = 1) => n.toLocaleString('es-ES', { maximumFractionDigits: d });
const porcentaje = (p) => (p * 100).toLocaleString('es-ES', { maximumSignificantDigits: 3 }) + ' %';
const fila = (celdas, etiqueta = 'td') =>
  '<tr>' + celdas.map((c) => `<${etiqueta}>${c}</${etiqueta}>`).join('') + '</tr>';
const tabla = (cabecera, filas) =>
  `<div class="tabla-contenedor"><table class="tabla">${fila(cabecera, 'th')}${filas.map((f) => fila(f)).join('')}</table></div>`;
const seccion = (titulo, contenido) => `<h2>${titulo}</h2>${contenido}`;
const listaPremios = (veces) => veces.map((v) => `${v.anio} (${v.categoria})`).join(', ');
