import "./TablaGastos.css";

export default function TablaGastos({ gastos }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-gastos">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>EN QUÉ SE GASTÓ</th>
            <th>FECHA</th>
            <th>MONTO</th>
          </tr>
        </thead>
        <tbody>
          {gastos.map((gasto) => (
            <tr key={gasto.id}>
              <td className="columna-id">{gasto.id}</td>
              <td className="tabla-gastos__concepto">{gasto.concepto}</td>
              <td className="tabla-gastos__fecha">{gasto.fecha}</td>
              <td className="tabla-gastos__monto">$ {gasto.monto}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}