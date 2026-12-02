import "./TablaEntradaGastos.css";

export default function TablaEntradaGastos({ registros }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-entradas-gastos">
        <thead>
          <tr>
            <th>CÓDIGO</th>
            <th>FECHA Y HORA</th>
            <th>TIPO</th>
            <th>CONCEPTO</th>
            <th>IMPORTE</th>
            <th>REGISTRÓ</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((registro) => (
            <tr key={registro.codigo}>
              <td className="tabla-entradas-gastos__codigo">{registro.codigo}</td>
              <td className="tabla-entradas-gastos__fecha">{registro.fechaHora}</td>
              <td className="tabla-entradas-gastos__tipo">
                <span className="tabla-entradas-gastos__solo-lista">Tipo: </span>
                {registro.tipo}
              </td>
              <td className="tabla-entradas-gastos__concepto">
                <span className="tabla-entradas-gastos__solo-lista">Concepto: </span>
                {registro.concepto}
              </td>
              <td className="tabla-entradas-gastos__importe">$ {registro.importe}</td>
              <td className="tabla-entradas-gastos__registro">
                <span className="tabla-entradas-gastos__solo-lista">Registró: </span>
                {registro.registro}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}