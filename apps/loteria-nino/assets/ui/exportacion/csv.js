// CSV con ';' y BOM para Excel en español.
const aCsv = (filas) => '\ufeff' + filas
  .map((f) => f.map((c) => (typeof c === 'number' ? String(c).replace('.', ',') : `"${String(c).replaceAll('"', '""')}"`)).join(';'))
  .join('\r\n');
