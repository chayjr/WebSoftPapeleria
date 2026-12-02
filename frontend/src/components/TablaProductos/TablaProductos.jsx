import { useState } from "react";
import { FaEllipsisV } from "react-icons/fa";
import BotonAccion from "../BotonAccion";
import "./TablaProductos.css";

export default function TablaProductos({ productos, onEditar, onDesactivar, onReactivar }) {
  // Id del producto que tiene abierto el menú de 3 puntos (solo en celular)
  const [menuId, setMenuId] = useState(null);

  const elegirOpcion = (accion, id) => {
    setMenuId(null);
    accion(id);
  };

  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-productos">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>CÓDIGO</th>
            <th>PRODUCTO</th>
            <th>CATEGORÍA</th>
            <th>PRECIO $</th>
            <th>CANTIDAD</th>
            <th>ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => {
            const inactivo = !producto.activo;
            // Un producto desactivado no se marca como stock bajo
            const stockBajo = !inactivo && producto.cantidad <= producto.cantidadMinima;
            const clase = inactivo
              ? "tabla-productos__fila--inactivo"
              : stockBajo
              ? "tabla-productos__fila--bajo"
              : "";
            const menuAbierto = menuId === producto.id;
            // Desactivar o Reactivar, según el estado del producto
            const accionEstado = inactivo
              ? { texto: "Reactivar", variante: "azul", ejecutar: onReactivar }
              : { texto: "Desactivar", variante: "naranja", ejecutar: onDesactivar };

            return (
              <tr key={producto.id} className={clase}>
                <td className="columna-id">{producto.id}</td>
                <td className="tabla-productos__codigo">{producto.codigo}</td>
                <td className="tabla-productos__nombre">
                  {producto.nombre}
                  {inactivo && <span className="tabla-productos__estado">Inactivo</span>}
                </td>
                <td className="tabla-productos__categoria">{producto.categoria}</td>
                <td className="tabla-productos__precio">
                  <span className="tabla-productos__solo-lista">$ </span>
                  {producto.precio}
                </td>
                <td className="tabla-productos__cantidad">
                  <span className="tabla-productos__solo-lista">Cantidad: </span>
                  {producto.cantidad}
                  {stockBajo && (
                    <span className="tabla-productos__alerta">Stock bajo</span>
                  )}
                </td>
                <td className="tabla-productos__opciones">
                  <div className="tabla-productos__acciones">
                    <BotonAccion
                      texto="Editar"
                      variante="verde"
                      onClick={() => onEditar(producto.id)}
                    />
                    <BotonAccion
                      texto={accionEstado.texto}
                      variante={accionEstado.variante}
                      onClick={() => accionEstado.ejecutar(producto.id)}
                    />
                  </div>

                  <div
                    className="tabla-productos__menu"
                    onKeyDown={(e) => e.key === "Escape" && setMenuId(null)}
                  >
                    <button
                      type="button"
                      className="tabla-productos__puntos"
                      aria-label={"Opciones de " + producto.nombre}
                      aria-expanded={menuAbierto}
                      onClick={() => setMenuId(menuAbierto ? null : producto.id)}
                    >
                      <FaEllipsisV />
                    </button>
                    {menuAbierto && (
                      <>
                        {/* Capa invisible: al tocar fuera se cierra el menú */}
                        <div
                          className="tabla-productos__fuera"
                          onClick={() => setMenuId(null)}
                        />
                        <div className="tabla-productos__desplegable">
                          <BotonAccion
                            texto="Editar"
                            variante="verde"
                            onClick={() => elegirOpcion(onEditar, producto.id)}
                          />
                          <BotonAccion
                            texto={accionEstado.texto}
                            variante={accionEstado.variante}
                            onClick={() => elegirOpcion(accionEstado.ejecutar, producto.id)}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}