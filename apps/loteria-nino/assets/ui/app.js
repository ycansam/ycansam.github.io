// Orquestador: estado, eventos y repintado.
let analisis;

function preparar() {
  const premios = HISTORICO.concat(almacenSorteos.todos());
  analisis = crearAnalisis(premios);
  $('base').textContent = `Base cargada: ${entero(premios.length)} premios hasta ${analisis.ultimoAnio}; la estadística usa los ${entero(analisis.historico.n)} desde ${UNIFORME_DESDE}.`;
}

function calcular() {
  const texto = $('numero').value.trim();
  const valido = /^\d{5}$/.test(texto);
  $('error').hidden = valido || texto === '';
  $('resultado').innerHTML = valido
    ? informe({
        ...analisis,
        numero: texto,
        perfil: UNIVERSO.perfiles[Number(texto)],
        resultado: analisis.puntuar(texto),
        sorteos: Math.max(1, Math.floor(Number($('sorteos').value)) || 1),
      })
    : '';
}

function recargar() { preparar(); calcular(); }

function anadirSorteos() {
  const anio = Number($('anio').value);
  const categoria = $('categoria').value;
  const numeros = $('nuevos').value.match(/\b\d{5}\b/g) ?? [];
  if (!(anio >= 1812 && anio <= 2100) || !numeros.length) {
    $('aviso-alta').textContent = 'Indica el año y al menos un número de 5 cifras.';
    return;
  }
  const n = almacenSorteos.anadir(numeros.map((numero) => [anio, categoria, numero]));
  $('aviso-alta').textContent = `Añadidos ${n} premios.`;
  $('nuevos').value = '';
  recargar();
}

$('numero').addEventListener('input', calcular);
$('sorteos').addEventListener('input', calcular);
$('anadir').addEventListener('click', anadirSorteos);
$('borrar').addEventListener('click', () => {
  almacenSorteos.borrar();
  $('aviso-alta').textContent = 'Borrados los sorteos añadidos.';
  recargar();
});
preparar();
$('numero').value = new URLSearchParams(location.search).get('numero') ?? '';
calcular();
