// ZIP sin compresión, suficiente para un XLSX.
const TABLA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLA_CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const le = (valor, bytes) => Array.from({ length: bytes }, (_, i) => (valor >>> (8 * i)) & 0xff);

function unirBytes(trozos) {
  const salida = new Uint8Array(trozos.reduce((s, t) => s + t.length, 0));
  trozos.reduce((pos, t) => { salida.set(t, pos); return pos + t.length; }, 0);
  return salida;
}

function crearZip(archivos) {
  const locales = [], central = [];
  let posicion = 0;
  for (const [nombre, texto] of archivos) {
    const n = new TextEncoder().encode(nombre), datos = new TextEncoder().encode(texto);
    const comun = [...le(20, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(33, 2), ...le(crc32(datos), 4), ...le(datos.length, 4), ...le(datos.length, 4), ...le(n.length, 2), ...le(0, 2)];
    const local = unirBytes([Uint8Array.from([...le(0x04034b50, 4), ...comun]), n, datos]);
    central.push(unirBytes([Uint8Array.from([...le(0x02014b50, 4), ...le(20, 2), ...comun, ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(posicion, 4)]), n]));
    locales.push(local);
    posicion += local.length;
  }
  const directorio = unirBytes(central);
  const fin = Uint8Array.from([...le(0x06054b50, 4), ...le(0, 4), ...le(archivos.length, 2), ...le(archivos.length, 2), ...le(directorio.length, 4), ...le(posicion, 4), ...le(0, 2)]);
  return unirBytes([...locales, directorio, fin]);
}
