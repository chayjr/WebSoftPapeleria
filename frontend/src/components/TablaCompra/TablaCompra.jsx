import { FaTrash, FaRegTimesCircle } from "react-icons/fa";
import "./TablaCompra.css";

export default function TablaCompra({
  productos,
  onCambiar = () => {},
  onEliminar = () => {},
}) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-compra">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>PRODUCTO</th>
            <th>STOCK ACTUAL</th>
            <th>CANTIDAD COMPRADA</th>
            <th>PRECIO MAYOREO $</th>
            <th>PRECIO ACTUAL $</th>
            <th>PRECIO NUEVO $</th>
            <th>SUBTOTAL</th>
            <th>QUITAR</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id}>
              <td className="columna-id">{producto.id}</td>
              <td className="tabla-compra__nombre">{producto.nombre}</td>
              <td className="tabla-compra__stock">
                <span className="tabla-compra__solo-lista">Stock actual: </span>
                {producto.stock}
              </td>
              <td className="tabla-compra__cantidad">
                <span className="tabla-compra__solo-lista">Cantidad comprada</span>
                <input
                  className="tabla-compra__campo"
                  type="number"
                  aria-label={"Cantidad comprada de " + producto.nombre}
                  min="1"
                  step="1"
                  value={producto.cantidad}
                  onChange={(e) => onCambiar(producto.id, "cantidad", e.target.value)}
                />
              </td>
              <td className="tabla-compra__costo">
                <span className="tabla-compra__solo-lista">Precio mayoreo $</span>
                <input
                  className="tabla-compra__campo"
                  type="number"
                  aria-label={"Precio mayoreo de " + producto.nombre}
                  min="0"
                  step="0.01"
                  value={producto.costo}
                  onChange={(e) => onCambiar(producto.id, "costo", e.target.value)}
                />
              </td>
              <td className="tabla-compra__actual">
                <span className="tabla-compra__solo-lista">Precio actual: $ </span>
                {producto.precioActual}
              </td>
              <td className="tabla-compra__nuevo">
                <span className="tabla-compra__solo-lista">Precio nuevo $</span>
                <input
                  className="tabla-compra__campo"
                  type="number"
                  aria-label={"Precio nuevo de " + producto.nombre}
                  min="0"
                  step="0.01"
                  value={producto.precioNuevo}
                  onChange={(e) => onCambiar(producto.id, "precioNuevo", e.target.value)}
                />
              </td>
              <td className="tabla-compra__subtotal">
                <span className="tabla-compra__solo-lista">Subtotal: $ </span>
                {Number((Number(producto.cantidad) * Number(producto.costo)).toFixed(2))}
              </td>
              <td className="tabla-compra__quitar">
                <button
                  type="button"
                  className="tabla__eliminar"
                  aria-label={"Quitar " + producto.nombre}
                  onClick={() => onEliminar(producto.id)}
                >
                  <FaTrash className="tabla-compra__icono-tabla" />
                  <FaRegTimesCircle className="tabla-compra__icono-lista" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}