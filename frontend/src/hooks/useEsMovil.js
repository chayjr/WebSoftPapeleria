import { useSyncExternalStore } from "react";

// Mismo punto de corte que usan los estilos de celular
const CONSULTA = "(max-width: 600px)";

const suscribir = (avisar) => {
  const lista = window.matchMedia(CONSULTA);
  lista.addEventListener("change", avisar);
  return () => lista.removeEventListener("change", avisar);
};

const obtener = () => window.matchMedia(CONSULTA).matches;

// true en celular (600 px o menos); se actualiza al girar o cambiar el tamaño de la pantalla
export default function useEsMovil() {
  return useSyncExternalStore(suscribir, obtener, () => false);
}