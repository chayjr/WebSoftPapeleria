import { FaTrash, FaMinus, FaPlus, FaRegTimesCircle } from "react-icons/fa";
import "./TablaVenta.css";

export default function TablaVenta({ productos, onEliminar, onCambiarCantidad = () => {} }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-venta">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>CÓDIGO</th>
            <th>PRODUCTO</th>
            <th>CANTIDAD</th>
            <th>PRECIO $</th>
            <th>SUBTOTAL</th>
            <th>ELIMINAR</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id}>
              <td className="columna-id">{producto.id}</td>
              <td className="tabla-venta__codigo">{producto.codigo}</td>
              <td className="tabla-venta__nombre">{producto.nombre}</td>
              <td className="tabla-venta__control">
                <button
                  type="button"
                  className="tabla-venta__paso"
                  aria-label={"Quitar una unidad de " + producto.nombre}
                  disabled={producto.cantidad <= 1}
                  onClick={() => onCambiarCantidad(producto.id, producto.cantidad - 1)}
                >
                  <FaMinus />
                </button>
                <input
                  className="tabla-venta__cantidad"
                  type="number"
                  min="1"
                  max="999"
                  step="1"
                  value={producto.cantidad}
                  onChange={(e) => onCambiarCantidad(producto.id, e.target.value)}
                  aria-label={"Cantidad de " + producto.nombre}
                />
                <button
                  type="button"
                  className="tabla-venta__paso"
                  aria-label={"Agregar una unidad de " + producto.nombre}
                  disabled={producto.cantidad >= 999}
                  onClick={() => onCambiarCantidad(producto.id, producto.cantidad + 1)}
                >
                  <FaPlus />
                </button>
              </td>
              <td className="tabla-venta__precio">{producto.precio}</td>
              <td className="tabla-venta__subtotal">
                <span className="tabla-venta__moneda">$ </span>
                {Number((producto.cantidad * producto.precio).toFixed(2))}
              </td>
              <td className="tabla-venta__quitar">
                <button
                  type="button"
                  className="tabla__eliminar"
                  aria-label={"Eliminar " + producto.nombre}
                  onClick={() => onEliminar(producto.id)}
                >
                  <FaTrash className="tabla-venta__icono-tabla" />
                  <FaRegTimesCircle className="tabla-venta__icono-lista" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}