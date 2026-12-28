// Lanza el motor en un Web Worker creado desde un Blob (funciona también con file://).
function crearEjecutor({ alProgresar, alTerminar, alHistorial, alFallar }) {
  let canal = null, id = 0;
  const recibir = (m) => {
    if (m.id !== id) return;
    if (m.tipo === 'progreso') alProgresar(m);
    else if (m.tipo === 'fin') alTerminar(m.resultado);
    else if (m.tipo === 'historial') alHistorial(m);
    else alFallar(m.mensaje);
  };
  const enHiloPrincipal = () => {
    const ambito = { postMessage: recibir };
    instalarObrero(ambito);
    return { enviar: (data) => ambito.onmessage({ data }), cerrar: () => ambito.onmessage({ data: { tipo: 'pausar' } }), conWorker: false };
  };
  const abrir = () => {
    try {
      const codigo = [crearPcg32, crearMotor, buscarApariciones, instalarObrero].join('\n') + '\ninstalarObrero(self);';
      const trabajador = new Worker(URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' })));
      trabajador.onmessage = (e) => recibir(e.data);
      trabajador.onerror = (e) => alFallar(e.message);
      return { enviar: (d) => trabajador.postMessage(d), cerrar: () => trabajador.terminate(), conWorker: true };
    } catch {
      return enHiloPrincipal();
    }
  };
  const enviar = (mensaje) => canal?.enviar(mensaje);
  return {
    iniciar(config) {
      canal?.cerrar();
      canal = abrir();
      canal.enviar({ tipo: 'iniciar', id: ++id, config });
      return canal.conWorker;
    },
    pausar: () => enviar({ tipo: 'pausar' }),
    reanudar: () => enviar({ tipo: 'reanudar' }),
    cancelar() { id++; canal?.cerrar(); canal = null; },
    historial: (numero) => enviar({ tipo: 'historial', numero }),
  };
}
