// PDF 1.4 mínimo: líneas de texto (Helvetica) y gráficos como JPEG.
function crearPdf(lineas, imagenes) {
  const LINEAS = 54;
  const bytes = (t) => Uint8Array.from(t, (c) => (c.charCodeAt(0) < 256 ? c.charCodeAt(0) : 63));
  const escapar = (t) => String(t).replace(/[\u2013\u2014\u2212]/g, '-').replace(/[\\()]/g, '\\$&');
  const objetos = [null, null, bytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')];
  const paginas = [];
  const flujo = (diccionario, datos) => unirBytes([bytes(`<< ${diccionario} /Length ${datos.length} >>\nstream\n`), datos, bytes('\nendstream')]);
  const pagina = (contenido, recursos) => {
    const c = objetos.push(flujo('', bytes(contenido)));
    paginas.push(objetos.push(bytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> ${recursos} >> /Contents ${c} 0 R >>`)));
  };
  for (let i = 0; i < lineas.length; i += LINEAS) {
    pagina(`BT /F1 9 Tf 14 TL 40 800 Td ${lineas.slice(i, i + LINEAS).map((l) => `(${escapar(l)}) Tj T*`).join(' ')} ET`, '');
  }
  for (const { titulo, jpeg, ancho, alto } of imagenes) {
    const imagen = objetos.push(flujo(`/Type /XObject /Subtype /Image /Width ${ancho} /Height ${alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, jpeg));
    const altura = (515 * alto) / ancho;
    pagina(`BT /F1 12 Tf 40 800 Td (${escapar(titulo)}) Tj ET q 515 0 0 ${altura.toFixed(1)} 40 ${(780 - altura).toFixed(1)} cm /I Do Q`, `/XObject << /I ${imagen} 0 R >>`);
  }
  objetos[0] = bytes('<< /Type /Catalog /Pages 2 0 R >>');
  objetos[1] = bytes(`<< /Type /Pages /Kids [${paginas.map((p) => `${p} 0 R`).join(' ')}] /Count ${paginas.length} >>`);
  const trozos = [bytes('%PDF-1.4\n')];
  const posiciones = [];
  let posicion = trozos[0].length;
  objetos.forEach((o, i) => {
    const objeto = unirBytes([bytes(`${i + 1} 0 obj\n`), o, bytes('\nendobj\n')]);
    posiciones.push(posicion);
    posicion += objeto.length;
    trozos.push(objeto);
  });
  trozos.push(bytes(`xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${posiciones.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${posicion}\n%%EOF`));
  return unirBytes(trozos);
}
