import "./TotalVenta.css";

export default function TotalVenta({ etiqueta, monto, destacado = false }) {
  return (
    <p className={destacado ? "total-venta total-venta--destacado" : "total-venta"}>
      <span>{etiqueta}:</span> <span>$ {monto}</span>
    </p>
  );
}