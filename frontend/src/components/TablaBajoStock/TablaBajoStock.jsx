import "./TablaBajoStock.css";

export default function TablaBajoStock({ productos }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-bajo-stock">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>CÓDIGO</th>
            <th>PRODUCTO</th>
            <th>EXISTENCIA</th>
            <th>MÍNIMO</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id} className="tabla-bajo-stock__fila--bajo">
              <td className="columna-id">{producto.id}</td>
              <td className="tabla-bajo-stock__codigo">{producto.codigo}</td>
              <td className="tabla-bajo-stock__nombre">{producto.nombre}</td>
              <td className="tabla-bajo-stock__existencia">
                <span className="tabla-bajo-stock__solo-lista">Existencia: </span>
                {producto.existencia}
                <span className="tabla-bajo-stock__alerta">
                  {producto.existencia === 0 ? "Agotado" : "Stock bajo"}
                </span>
              </td>
              <td className="tabla-bajo-stock__minimo">
                <span className="tabla-bajo-stock__solo-lista">Mínimo: </span>
                {producto.minimo}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}