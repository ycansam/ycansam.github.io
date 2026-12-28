// Convierte un número ya analizado en el informe.
function filaPremio(nombre, p, euros, sorteos) {
  return [nombre, euros, `1 entre ${entero(1 / p)}`, porcentaje(p), porcentaje(enVariosSorteos(p, sorteos))];
}

function apartadoPerfil(perfil) {
  const filas = RASGOS.map(([nombre, leer], i) => {
    const comparten = UNIVERSO.rasgos[i].get(leer(perfil));
    return [nombre, leer(perfil), entero(comparten), porcentaje(comparten / TOTAL_NUMEROS)];
  });
  return `<p>Cifras por posición: ${perfil.cifras.join(' · ')}. Diferencias consecutivas: ${perfil.diferencias.join(', ')}.</p>` +
    tabla(['Rasgo', 'Este número', 'Números que lo comparten', 'Del universo'], filas);
}

function apartadoProbabilidad(resultado, sorteos) {
  return `<p>Estructura <b>${clasificar(resultado.rareza)}</b>: su clase la comparte el ${porcentaje(resultado.probEstructura)} de los números, ` +
    `y el ${porcentaje(resultado.rareza)} está en una clase igual de rara o más.</p>` +
    tabla(['Premio', 'Euros por décimo', 'En un sorteo', '%', `En ${sorteos} sorteo(s)`], [
      ...PREMIOS.map((x) => filaPremio(x.nombre, x.numeros / TOTAL_NUMEROS, entero(x.euros), sorteos)),
      filaPremio('<b>Al menos uno de estos</b>', probAlgunPremio(TOTAL_NUMEROS), '—', sorteos),
    ]) + `<p>Importes antes de impuestos. Cada décimo cuesta ${PRECIO_DECIMO} € y devuelve de media ${entero(PRECIO_DECIMO * RETORNO)} € (contando todos los premios).</p>`;
}

function apartadoCifras(perfil, h) {
  return tabla(['Posición', 'Cifra', 'Veces en esa posición', 'Frecuencia', 'Intervalo 95 %', 'Teórica'],
    perfil.cifras.map((c, i) => [i + 1, c, h.posicion[i][c], porcentaje(h.posicion[i][c] / h.n),
      wilson(h.posicion[i][c], h.n).map(porcentaje).join(' – '), '10 %']));
}

function apartadoHistorico(numero, perfil, h, veces, ultimoAnio) {
  const historia = veces.length
    ? `Ha salido ${veces.length} vez/veces: ${listaPremios(veces)}. Última: hace ${ultimoAnio - Math.max(...veces.map((v) => v.anio))} año(s). El tiempo sin salir no cambia nada: el sorteo no tiene memoria.`
    : 'No consta en los datos disponibles.';
  const filas = RASGOS.map(([nombre, leer], i) => {
    const valor = leer(perfil);
    const observado = h.rasgos[i].get(valor) ?? 0;
    return [nombre, valor, observado, porcentaje(observado / h.n), porcentaje(UNIVERSO.rasgos[i].get(valor) / TOTAL_NUMEROS)];
  });
  const finales = TERMINACIONES.filter(([, t]) => numero.endsWith(t));
  const extracciones = TERMINACIONES.length
    ? `<p>Extracciones de 4 cifras con su terminación: ${finales.length ? finales.map(([a, t]) => `${a} (${t})`).join(', ') : 'ninguna registrada'}.</p>`
    : '';
  return `<p><b>${numero}</b>: ${historia}</p>` + extracciones +
    tabla(['Rasgo', 'Valor', `Premios con él desde ${UNIFORME_DESDE}`, 'Observado', 'Teórico'], filas);
}

function apartadoContrastes({ historico: h, contrastes, repetidos }) {
  const top = (mapa) => [...mapa].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} (${v})`).join(', ');
  const sumas = top(h.rasgos[RASGOS.findIndex(([n]) => n === 'Suma de cifras')]);
  const filas = contrastes.map(([nombre, r]) => [nombre, decimal(r.estadistico), r.gl, decimal(r.p, 4),
    decimal(r.pAjustado, 4), decimal(r.w, 2), r.pAjustado < 0.05 ? '<b>significativa</b>' : 'compatible con el azar']);
  return tabla(['Contraste ji-cuadrado', 'χ²', 'g.l.', 'p', 'p ajustado (Holm)', 'Tamaño w', 'Desviación'], filas) +
    `<p>Potencia limitada: con ${entero(h.n)} premios solo se detectan desviaciones grandes. "Compatible con el azar" no demuestra que el sorteo sea uniforme.</p>` +
    `<p>Sumas más habituales: ${sumas}.</p>` +
    `<p>Parejas contiguas más frecuentes (media esperada ${decimal(4 * h.n / 100)}): ${top(h.parejas)}.</p>` +
    `<p>Tríos contiguos más frecuentes (media esperada ${decimal(3 * h.n / 1000, 2)}): ${top(h.trios)}.</p>` +
    `<p>Coincidencias entre sorteos desde ${UNIFORME_DESDE}: esperadas por azar ${decimal(repetidos.esperados, 2)}, observadas ${repetidos.observados}.</p>`;
}

function apartadoPuntuacion(r) {
  return `<p class="puntuacion">${decimal(r.puntuacion)} / 100</p><p>Mide parecido con lo habitual. <b>No es una probabilidad de salir.</b></p>` +
    tabla(['Componente', 'Cómo se mide (percentil entre los 100.000)', 'Percentil', 'Peso', 'Aporta'], [
      ['Matemático', 'Cuántos números comparten su clase de estructura', 'matematico'],
      ['Histórico', 'Frecuencia de sus cifras en su posición', 'historico'],
      ['Patrones', 'Asociación entre sus cifras contiguas', 'patrones'],
    ].map(([nombre, como, k]) => [nombre, como, decimal(r.partes[k]), porcentaje(PESOS[k]), decimal(r.partes[k] * PESOS[k])]));
}

function informe(datos) {
  const { numero, perfil, resultado, historico, apariciones, sorteos, ultimoAnio } = datos;
  const veces = apariciones.get(numero) ?? [];
  return [
    seccion(`Puntuación estadística del ${numero}`, apartadoPuntuacion(resultado)),
    seccion('Clasificación', `<p>Su puntuación supera a la del ${porcentaje(resultado.supera)} de los 100.000 números y empata con el ${porcentaje(resultado.empata)}.</p>`),
    seccion('Conclusión', `<p>Exacto: la probabilidad de llevarse al menos un premio de la tabla con el ${numero} es ${porcentaje(probAlgunPremio(TOTAL_NUMEROS))} por sorteo, la misma que con cualquier otro. Descriptivo: la puntuación, la etiqueta de estructura y el histórico.</p>`),
    seccion('1. Perfil matemático', apartadoPerfil(perfil)),
    seccion('2. Estructura y probabilidad', apartadoProbabilidad(resultado, sorteos)),
    seccion('3. Cifras individuales', apartadoCifras(perfil, historico)),
    seccion('4. Comparación con el histórico', apartadoHistorico(numero, perfil, historico, veces, ultimoAnio)),
    seccion('5. Frecuencias y contrastes', apartadoContrastes(datos)),
    ...APARTADOS_PROPIOS.map((a) => seccion(a.titulo, a.pintar(datos))),
  ].join('');
}
