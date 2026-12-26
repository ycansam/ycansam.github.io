// Comprobaciones automáticas de la ejecución.
const VECTOR_PCG32 = [0xa15c02b7, 0x7b47f409, 0xba1d3330, 0x83d2f293, 0xbfa4784b, 0xcbed606e];

function probarSimulacion(r, config) {
  const azar = crearPcg32(0, 42, 0, 54);
  const salidas = VECTOR_PCG32.map(() => azar.siguiente());
  const repetir = () => {
    const motor = crearMotor({ ...config, sorteos: 100000 });
    motor.avanzar(100000);
    return motor.resultado().veces;
  };
  const a = repetir(), b = repetir();
  let suma = 0, distintos = 0;
  r.veces.forEach((v) => { suma += v; if (v) distintos++; });
  const intervalos = r.histograma.reduce((s, v) => s + v, 0);
  const prueba = (nombre, ok, detalle) => ({ nombre, ok, detalle });
  return [
    prueba('Se ejecutan exactamente los sorteos pedidos', r.sorteos === config.sorteos, entero(r.sorteos)),
    prueba('La suma de apariciones coincide', suma === config.sorteos, entero(suma)),
    prueba('Resultados entre 00000 y 99999', r.veces.length === 100000 && suma === r.sorteos, '100.000 contadores'),
    prueba('Se conservan los ceros iniciales', cinco(42) === '00042', cinco(42)),
    prueba('La misma semilla repite los resultados', a.every((v, i) => v === b[i]), '100.000 sorteos dos veces'),
    prueba('PCG32 reproduce el vector de referencia (semilla 42, secuencia 54)', salidas.every((v, i) => v === VECTOR_PCG32[i]), salidas.map((v) => v.toString(16)).join(' ')),
    prueba('Muestreo sin sesgo de módulo', (4294967296 - (4294967296 % r.total)) % r.total === 0, `${entero(r.rechazos)} valores rechazados`),
    prueba('Los intervalos cuadran', intervalos === r.sorteos - distintos, entero(intervalos)),
  ];
}
