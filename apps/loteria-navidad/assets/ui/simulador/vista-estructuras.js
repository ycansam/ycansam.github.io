function pintarEstructuras(d) {
  const grupos = d.estructuras, sumas = grupos.filter((g) => g.nombre.startsWith('Suma ')), otros = grupos.filter((g) => !g.nombre.startsWith('Suma '));
  const filas = (lista) => tabla(['Categoría', 'Combinaciones', 'Apariciones', 'Observado', 'Teórico', 'Diferencia', 'z'],
    lista.map((g) => [g.nombre, entero(g.combinaciones), entero(g.apariciones), porcentaje(g.observado), porcentaje(g.teorico), porcentaje(g.diferencia), decimal(g.z, 2)]));
  salida('estructuras').innerHTML = `${lienzo('g-estructuras')}${lienzo('g-sumas')}
    <p>Secuencias: 3 o más cifras en escalera. «Consecutivas»: al menos 2. Predominio: 3 o más de las 5 cifras.</p>
    ${filas(otros)}<details><summary>Suma de las cinco cifras (0 a 45)</summary>${filas(sumas)}</details>`;
  const patrones = otros.filter((g) => g.nombre.startsWith('Patrón'));
  graficoBarras($('g-estructuras'), 'Patrones: observado % (línea: teórico)', patrones.map((g) => 100 * g.observado),
    patrones.map((g) => g.nombre.replace('Patrón: ', '')), patrones.map((g) => 100 * g.teorico));
  graficoBarras($('g-sumas'), 'Suma de cifras: observado % (línea: teórico)', sumas.map((g) => 100 * g.observado), sumas.map((_, i) => String(i)), sumas.map((g) => 100 * g.teorico));
}
