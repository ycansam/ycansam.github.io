// Gráficos en canvas, sin librerías.
function prepararLienzo(canvas, titulo) {
  canvas.width = 800;
  canvas.height = 300;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', titulo);
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 800, 300);
  g.font = '12px system-ui, sans-serif';
  g.fillStyle = '#1d1d1d';
  g.fillText(titulo, 8, 16);
  return g;
}

function trazarEjes(g, minimo, maximo, etiquetas) {
  g.fillStyle = '#555';
  g.fillText(decimal(maximo, 2), 8, 36);
  g.fillText(decimal(minimo, 2), 8, 278);
  etiquetas.forEach(([x, texto]) => g.fillText(texto, x, 294));
}

const escalaY = (v, minimo, maximo) => 280 - ((v - minimo) / (maximo - minimo || 1)) * 245;

function dibujarSerie(g, valores, minimo, maximo, color) {
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  valores.forEach((v, i) => {
    const x = 60 + (i / Math.max(1, valores.length - 1)) * 730;
    if (i) g.lineTo(x, escalaY(v, minimo, maximo)); else g.moveTo(x, escalaY(v, minimo, maximo));
  });
  g.stroke();
}

const marcasX = (etiquetas) => {
  const salto = Math.max(1, Math.ceil(etiquetas.length / 12));
  return etiquetas.map((t, i) => [60 + (i / etiquetas.length) * 730, t]).filter((_, i) => i % salto === 0);
};

// Barras con línea de referencia opcional (valor teórico por barra).
function graficoBarras(canvas, titulo, valores, etiquetas, referencia, desdeCero = true) {
  const g = prepararLienzo(canvas, titulo);
  const todos = valores.concat(referencia ?? []);
  const maximo = Math.max(...todos) * 1.02;
  const minimo = desdeCero ? 0 : Math.min(...todos) * 0.98;
  const ancho = 730 / valores.length;
  g.fillStyle = '#9b1c1c';
  valores.forEach((v, i) => {
    const y = escalaY(v, minimo, maximo);
    g.fillRect(60 + i * ancho, y, Math.max(1, ancho - 1), 280 - y);
  });
  if (referencia) dibujarSerie(g, referencia, minimo, maximo, '#1f5fbf');
  trazarEjes(g, minimo, maximo, marcasX(etiquetas));
}

function graficoLineas(canvas, titulo, series, etiquetas) {
  const g = prepararLienzo(canvas, titulo);
  const todos = series.flatMap((s) => s.valores);
  const minimo = Math.min(...todos), maximo = Math.max(...todos);
  series.forEach((s, i) => {
    dibujarSerie(g, s.valores, minimo, maximo, s.color);
    g.fillStyle = s.color;
    g.fillText(s.nombre, 420 + i * 130, 16);
  });
  trazarEjes(g, minimo, maximo, marcasX(etiquetas));
}

// Filas = posiciones, columnas = cifras; color según la diferencia con el 10 %.
function mapaCalor(canvas, titulo, matriz, sorteos) {
  const g = prepararLienzo(canvas, titulo);
  const desvio = matriz.map((f) => f.map((v) => v / sorteos - 0.1));
  const limite = Math.max(...desvio.flat().map(Math.abs)) || 1;
  desvio.forEach((fila, i) => fila.forEach((d, c) => {
    const fuerza = Math.abs(d) / limite;
    g.fillStyle = `hsl(${d >= 0 ? 0 : 215} 65% ${95 - 45 * fuerza}%)`;
    g.fillRect(60 + c * 73, 45 + i * 46, 71, 44);
    g.fillStyle = fuerza > 0.6 ? '#fff' : '#1d1d1d';
    g.fillText(porcentaje(matriz[i][c] / sorteos), 68 + c * 73, 72 + i * 46);
  }));
  g.fillStyle = '#1d1d1d';
  for (let i = 0; i < 5; i++) g.fillText(`Pos. ${i + 1}`, 8, 72 + i * 46);
  for (let c = 0; c < 10; c++) g.fillText(String(c), 92 + c * 73, 294);
}
