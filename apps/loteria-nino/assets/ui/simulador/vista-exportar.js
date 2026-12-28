function crearVistaExportar(d) {
  const contenedor = salida('exportar');
  const acciones = {
    'Ranking completo (CSV)': () => descargar(`ranking-${d.semilla.texto}.csv`, aCsv(tablaRanking(d, d.ranking.orden)), 'text/csv;charset=utf-8'),
    'Estadísticas (Excel)': () => descargar(`estadisticas-${d.semilla.texto}.xlsx`, crearXlsx(hojasDe(d)), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
    'Informe (PDF)': () => descargar(`informe-${d.semilla.texto}.pdf`, crearPdf(lineasPdf(d), imagenesDeGraficos()), 'application/pdf'),
    'Semilla, configuración y ejecución (JSON)': () => descargar(`ejecucion-${d.semilla.texto}.json`, JSON.stringify(configuracionDe(d), null, 2), 'application/json'),
  };
  contenedor.innerHTML = `<div class="formulario">${Object.keys(acciones).map((n) => `<button type="button">${n}</button>`).join('')}</div>
    <p>Semilla usada: <b>${d.semilla.texto}</b>. Al abrir el CSV, Excel puede ocultar los ceros iniciales; en el fichero .xlsx se conservan.</p>`;
  contenedor.querySelectorAll('button').forEach((b) => b.addEventListener('click', Object.values(acciones)[[...contenedor.querySelectorAll('button')].indexOf(b)]));
}

function imagenesDeGraficos() {
  return [...document.querySelectorAll('.simulador__grafico')].map((c) => ({
    titulo: c.getAttribute('aria-label'), ancho: c.width, alto: c.height,
    jpeg: Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]), (x) => x.charCodeAt(0)),
  }));
}
