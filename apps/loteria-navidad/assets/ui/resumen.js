// Tabla comparativa de grupos de premios. Cada elemento puede pesar varias veces.
const CABECERA_RESUMEN = ['Grupo', 'Premios', 'Puntuación media', 'Puntuación mediana', 'Supera al (media)',
  'Supera al (mediana)', 'Habituales', 'Poco habituales', 'Extremadamente raros'];

function filaResumen(nombre, lista) {
  const peso = (x) => x.peso ?? 1;
  const n = lista.reduce((s, x) => s + peso(x), 0);
  const media = (leer) => lista.reduce((s, x) => s + leer(x) * peso(x), 0) / n;
  const mediana = (leer) => {
    const orden = [...lista].sort((a, b) => leer(a) - leer(b));
    const enPosicion = (posicion) => {
      let acumulado = 0;
      return leer(orden.find((x) => (acumulado += peso(x)) > posicion));
    };
    return (enPosicion(Math.floor((n - 1) / 2)) + enPosicion(Math.floor(n / 2))) / 2;
  };
  const cuota = (etiqueta) => porcentaje(media((x) => (clasificar(x.rareza) === etiqueta ? 1 : 0)));
  return [nombre, entero(n),
    decimal(media((x) => x.puntuacion)), decimal(mediana((x) => x.puntuacion)),
    porcentaje(media((x) => x.supera)), porcentaje(mediana((x) => x.supera)),
    cuota('habitual'), cuota('poco habitual'), cuota('extremadamente poco habitual')];
}
