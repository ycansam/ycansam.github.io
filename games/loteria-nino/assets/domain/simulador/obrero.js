// Atiende órdenes de simulación; sirve dentro de un Worker o en el hilo principal.
function instalarObrero(ambito) {
  const TANDA = 100000;
  let motor = null, config = null, id = 0, pausado = false;
  const paso = (mio) => {
    if (mio !== id || pausado) return;
    const hechos = motor.avanzar(TANDA);
    if (hechos < config.sorteos) {
      ambito.postMessage({ tipo: 'progreso', id: mio, hechos, hitos: motor.hitos() });
      setTimeout(() => paso(mio), 0);
    } else ambito.postMessage({ tipo: 'fin', id: mio, resultado: motor.resultado() });
  };
  ambito.onmessage = ({ data }) => {
    try {
      if (data.tipo === 'iniciar') {
        id = data.id; config = data.config; pausado = false; motor = crearMotor(config);
        setTimeout(() => paso(data.id), 0);
      } else if (data.tipo === 'pausar') pausado = true;
      else if (data.tipo === 'reanudar') { pausado = false; paso(id); }
      else if (data.tipo === 'historial') {
        ambito.postMessage({ tipo: 'historial', id, numero: data.numero, posiciones: buscarApariciones(config, data.numero) });
      }
    } catch (error) {
      ambito.postMessage({ tipo: 'error', id, mensaje: String(error) });
    }
  };
}
