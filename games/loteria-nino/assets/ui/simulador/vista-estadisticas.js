function pintarEstadisticas(d) {
  const { ranking, resultado: r, digitos, intervalos, contrastes } = d;
  const N = r.sorteos;
  const mas = (valores, ancho) => valores.map((v, i) => [String(i).padStart(ancho, '0'), v]).sort((a, b) => b[1] - a[1]);
  const top = (valores, ancho, teorico) => tabla(['Combinación', 'Veces', 'Observado', 'Teórico'],
    mas(valores, ancho).slice(0, 5).map(([k, v]) => [k, entero(v), porcentaje(v / N), porcentaje(teorico)]));
  const minimo = ranking.fila(ranking.ascendente[0]).veces, maximo = ranking.fila(ranking.orden[0]).veces;
  const reparto = new Array(maximo - minimo + 1).fill(0);
  r.veces.forEach((v) => reparto[v - minimo]++);
  const k = reparto.map((_, i) => minimo + i);
  const tablaPosicion = tabla(['Cifra', 'Total', 'Pos. 1', 'Pos. 2', 'Pos. 3', 'Pos. 4', 'Pos. 5', 'Teórico'],
    digitos.global.map((v, c) => [c, porcentaje(v / (5 * N)), ...digitos.posicion.map((p) => porcentaje(p[c] / N)), '10 %']));

  salida('estadisticas').innerHTML = `
    <h3>Reparto de apariciones por número</h3>${lienzo('g-reparto')}<p>Barras: cuántos números han salido k veces. Línea azul: lo que predice la binomial.</p>
    ${lienzo('g-top')}${lienzo('g-bottom')}
    <h3>Cifras</h3><p>Más frecuente en la primera posición: <b>${mas(digitos.posicion[0], 1)[0][0]}</b>. En la última: <b>${mas(digitos.posicion[4], 1)[0][0]}</b>.</p>
    ${lienzo('g-digitos')}${lienzo('g-calor')}${tablaPosicion}
    ${digitos.parejas.map((p, i) => `<h3>Parejas más frecuentes, posiciones ${i + 1}-${i + 2}</h3>${top(p, 2, 0.01)}`).join('')}
    ${digitos.trios.map((p, i) => `<h3>Tríos más frecuentes, posiciones ${i + 1}-${i + 3}</h3>${top(p, 3, 0.001)}`).join('')}
    <h3>Combinaciones de cifras sin importar el orden</h3>${tabla(['Cifras', 'Órdenes posibles', 'Veces', 'Observado', 'Teórico'],
      digitos.combinaciones.slice(0, 10).map((c) => [c.clave, c.ordenes, entero(c.apariciones), porcentaje(c.apariciones / N), porcentaje(c.ordenes / r.total)]))}
    <h3>Repeticiones e intervalos</h3>
    <p>Intervalos medidos: ${entero(intervalos.cantidad)} (esperados ${entero(intervalos.totalEsperado)}). Premiado repetido en sorteos seguidos: ${entero(r.seguidos)}. Racha más larga: ${r.rachaMaxima.largo}.
    ${r.mayor.numero < 0 ? '' : `Mayor intervalo: ${entero(r.mayor.intervalo)} sorteos, el ${cinco(r.mayor.numero)} (del ${entero(r.mayor.desde)} al ${entero(r.mayor.hasta)}).`}</p>
    ${lienzo('g-intervalos')}
    <p>Números que más sorteos llevan sin salir al terminar. No por eso tienen más probabilidad en el siguiente: cada sorteo es independiente.</p>
    ${tabla(['Número', 'Sorteos sin salir'], intervalos.sinSalir.map((x) => [x.numero, entero(x.sorteos)]))}
    <h3>Pruebas de uniformidad (ji-cuadrado)</h3>
    ${tabla(['Contraste', 'χ²', 'g.l.', 'p', 'p ajustado (Holm)', 'Resultado'], contrastes.map((c) => [c.nombre, decimal(c.estadistico), entero(c.gl), decimal(c.p, 4), decimal(c.ajustado, 4),
      !c.fiable ? 'pocos sorteos: no fiable' : c.ajustado < 0.05 ? '<b>desviación detectada</b>' : 'no se detecta desviación']))}
    <p>No detectar desviación no demuestra aleatoriedad. Con muchos contrastes, alguno puede salir bajo por casualidad.</p>
    <h3>Evolución durante la simulación</h3>${lienzo('g-evolucion')}${lienzo('g-ji')}`;

  const nombres = k.map(String);
  graficoBarras($('g-reparto'), 'Números según veces que han salido', reparto, nombres, k.map((x) => numerosEsperadosCon(x, N, r.total)));
  for (const [id, titulo, lista] of [['g-top', 'Los 100 que más salen (línea: esperado)', ranking.orden], ['g-bottom', 'Los 100 que menos salen (línea: esperado)', ranking.ascendente]]) {
    const cien = lista.slice(0, 100);
    graficoBarras($(id), titulo, cien.map((n) => r.veces[n]), cien.map(cinco), cien.map(() => ranking.esperado));
  }
  graficoBarras($('g-digitos'), 'Frecuencia de cada cifra (línea: 10 %)', digitos.global.map((v) => (100 * v) / (5 * N)), [...'0123456789'], new Array(10).fill(10), false);
  mapaCalor($('g-calor'), 'Cifra por posición (rojo: por encima del 10 %; azul: por debajo)', digitos.posicion, N);
  graficoBarras($('g-intervalos'), 'Intervalos en tramos de 10.000 sorteos (línea: esperado)', intervalos.observados, intervalos.observados.map((_, i) => `${i * 10}k`), intervalos.esperados);
  const x = r.hitos.map((h) => `${decimal(h.sorteos / 1e6)} M`);
  const serie = (nombre, color, leer) => ({ nombre, color, valores: r.hitos.map(leer) });
  graficoLineas($('g-evolucion'), 'Frecuencia relativa a la esperada', [
    serie('mínimo', '#1f5fbf', (h) => (h.min * r.total) / h.sorteos), serie('máximo', '#9b1c1c', (h) => (h.max * r.total) / h.sorteos),
    ...(d.seguido === null ? [] : [serie('tu número', '#1a7f37', (h) => (h.seguido * r.total) / h.sorteos)])], x);
  graficoLineas($('g-ji'), 'Ji-cuadrado de los 100.000 números (esperado ≈ 99.999)', [serie('χ²', '#9b1c1c', (h) => h.ji)], x);
}
