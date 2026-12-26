// Compara varios números con el mismo cálculo que el informe.
function compararNumeros() {
  const numeros = ($('varios').value.match(/\b\d{5}\b/g) ?? []).slice(0, 10);
  $('comparativa').innerHTML = numeros.length < 2 ? '' : tabla(['Número', 'Puntuación', 'Supera al', 'Habitualidad', 'Veces que ha salido'],
    numeros.map((n) => {
      const r = analisis.puntuar(n);
      return [n, decimal(r.puntuacion), porcentaje(r.supera), clasificar(r.rareza), (analisis.apariciones.get(n) ?? []).length];
    }));
}
$('varios').addEventListener('input', compararNumeros);
for (const id of ['anadir', 'borrar']) $(id).addEventListener('click', compararNumeros);
