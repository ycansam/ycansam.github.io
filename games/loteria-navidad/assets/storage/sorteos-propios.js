// Sorteos añadidos por el usuario; funciona también sin localStorage.
const almacenSorteos = (() => {
  const CLAVE = 'loteria.sorteos';
  const leer = () => {
    try { return JSON.parse(localStorage.getItem(CLAVE)) ?? []; } catch { return []; }
  };
  let propios = leer();
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(propios)); } catch { /* solo en memoria */ }
  };
  return {
    todos: () => propios,
    anadir(premios) {
      const clave = ([a, , n]) => `${a}|${n}`;
      const vistos = new Set([...HISTORICO, ...propios].map(clave));
      const nuevos = premios.filter((p) => !vistos.has(clave(p)) && vistos.add(clave(p)));
      propios = propios.concat(nuevos);
      guardar();
      return nuevos.length;
    },
    borrar() { propios = []; guardar(); },
  };
})();
