import { useState } from "react";
import { FaChevronRight } from "react-icons/fa";
import Etiqueta from "../Etiqueta";
import Modal from "../Modal";
import BotonAccion from "../BotonAccion";
import "./TablaHistorial.css";

function Datos({ lineas }) {
  if (!lineas.length) return "—";
  return lineas.map((linea) => <div key={linea}>{linea}</div>);
}

export default function TablaHistorial({ movimientos }) {
  // Movimiento cuyo detalle está abierto (solo en celular)
  const [detalle, setDetalle] = useState(null);

  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-historial">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>FECHA Y HORA</th>
            <th>USUARIO</th>
            <th>ACCIÓN</th>
            <th>TABLA</th>
            <th>ID REG.</th>
            <th>DATOS ANTERIORES</th>
            <th>DATOS NUEVOS</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          {movimientos.map((movimiento) => (
            <tr key={movimiento.id}>
              <td className="columna-id">{movimiento.id}</td>
              <td className="tabla-historial__fecha tabla-historial__oculto">
                {movimiento.fechaHora}
              </td>
              {/* En celular esta celda resume el movimiento en una tarjeta */}
              <td className="tabla-historial__resumen">
                <span className="tabla-historial__solo-lista tabla-historial__fecha-lista">
                  {movimiento.fechaHora}
                </span>
                <span className="tabla-historial__usuario">
                  <span className="tabla-historial__solo-lista tabla-historial__prefijo">
                    Usuario:{" "}
                  </span>
                  {movimiento.usuario}
                </span>
                <span className="tabla-historial__solo-lista">
                  Acción: {movimiento.accion} · Tabla: {movimiento.tabla}
                </span>
                <span className="tabla-historial__solo-lista">
                  Registro: {movimiento.idRegistro}
                </span>
              </td>
              <td className="tabla-historial__oculto">
                <Etiqueta
                  texto={movimiento.accion}
                  variante={movimiento.accion === "Insertó" ? "verde" : "azul"}
                />
              </td>
              <td className="tabla-historial__oculto">{movimiento.tabla}</td>
              <td className="tabla-historial__oculto">{movimiento.idRegistro}</td>
              <td className="tabla-historial__datos tabla-historial__oculto">
                <Datos lineas={movimiento.datosAnteriores} />
              </td>
              <td className="tabla-historial__datos tabla-historial__oculto">
                <Datos lineas={movimiento.datosNuevos} />
              </td>
              <td className="tabla-historial__oculto">{movimiento.ip}</td>
              <td className="tabla-historial__ver">
                <button
                  type="button"
                  className="tabla-historial__abrir"
                  aria-label={"Ver detalle: " + movimiento.usuario + ", " + movimiento.fechaHora}
                  onClick={() => setDetalle(movimiento)}
                >
                  <FaChevronRight />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {detalle && (
        <Modal titulo="Detalle del movimiento" onCerrar={() => setDetalle(null)}>
          <dl className="tabla-historial__detalle">
            <dt>Datos anteriores</dt>
            <dd>
              <Datos lineas={detalle.datosAnteriores} />
            </dd>
            <dt>Datos nuevos</dt>
            <dd>
              <Datos lineas={detalle.datosNuevos} />
            </dd>
            <dt>IP</dt>
            <dd>{detalle.ip}</dd>
          </dl>
          <BotonAccion texto="Cerrar" variante="azul" onClick={() => setDetalle(null)} />
        </Modal>
      )}
    </div>
  );
}