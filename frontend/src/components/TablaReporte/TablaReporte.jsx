import "./TablaReporte.css";

export default function TablaReporte({ ventas }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-reporte">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>CÓDIGO</th>
            <th>PRODUCTOS VENDIDOS</th>
            <th>TOTAL VENDIDO</th>
            <th>FECHA</th>
          </tr>
        </thead>
        <tbody>
          {ventas.map((venta) => (
            <tr key={venta.codigo}>
              <td className="columna-id">{venta.id}</td>
              <td className="tabla-reporte__codigo">{venta.codigo}</td>
              <td className="tabla-reporte__productos">{venta.productos}</td>
              <td className="tabla-reporte__total">$ {venta.total}</td>
              <td className="tabla-reporte__fecha">{venta.fecha}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}