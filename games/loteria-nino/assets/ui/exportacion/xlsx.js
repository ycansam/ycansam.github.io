// Libro XLSX mínimo: hojas [{ nombre, filas }]. Los textos (p. ej. '00042') se guardan como texto.
function crearXlsx(hojas) {
  const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const celda = (c) => (typeof c === 'number' && Number.isFinite(c)
    ? `<c><v>${c}</v></c>` : `<c t="inlineStr"><is><t>${xml(c)}</t></is></c>`);
  const ns = 'http://schemas.openxmlformats.org';
  const cabecera = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const relaciones = (lista) => `${cabecera}<Relationships xmlns="${ns}/package/2006/relationships">${lista
    .map(([id, tipo, destino]) => `<Relationship Id="${id}" Type="${ns}/officeDocument/2006/relationships/${tipo}" Target="${destino}"/>`).join('')}</Relationships>`;
  const tipoHoja = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return crearZip([
    ['[Content_Types].xml', `${cabecera}<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipoHoja}.sheet.main+xml"/>${hojas
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tipoHoja}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', relaciones([['rId1', 'officeDocument', 'xl/workbook.xml']])],
    ['xl/workbook.xml', `${cabecera}<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets>${hojas
      .map((h, i) => `<sheet name="${xml(h.nombre)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', relaciones(hojas.map((_, i) => [`rId${i + 1}`, 'worksheet', `worksheets/sheet${i + 1}.xml`]))],
    ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${cabecera}<worksheet xmlns="${ns}/spreadsheetml/2006/main"><sheetData>${h.filas
      .map((f) => `<row>${f.map(celda).join('')}</row>`).join('')}</sheetData></worksheet>`]),
  ]);
}
