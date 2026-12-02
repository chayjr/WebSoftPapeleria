import { useState } from "react";
import { FaFilter, FaFilePdf } from "react-icons/fa";
import BotonAccion from "../BotonAccion";
import "./BarraFiltros.css";

export default function BarraFiltros({
  fechaInicio,
  fechaFin,
  fechaMinima,
  fechaMaxima,
  textoGenerar = "Generar reporte",
  children,
  onCambiarInicio = () => {},
  onCambiarFin = () => {},
  onGenerar = () => {},
  onDescargarPdf = () => {},
}) {
  // Solo en celular: los filtros se muestran u ocultan con el botón "Filtros"
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="barra-filtros">
      {/* Solo se ve en celular: dos botones chicos */}
      <div className="barra-filtros__movil">
        <button
          type="button"
          className="barra-filtros__toggle"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <FaFilter /> Filtros
        </button>
        <button
          type="button"
          className="barra-filtros__pdf"
          aria-label="Descargar PDF"
          onClick={onDescargarPdf}
        >
          <FaFilePdf /> PDF
        </button>
      </div>

      <div
        className={
          abierto
            ? "barra-filtros__panel barra-filtros__panel--abierto"
            : "barra-filtros__panel"
        }
      >
        <label className="barra-filtros__etiqueta">
          Fecha inicio:
          <input
            className="barra-filtros__fecha"
            type="date"
            min={fechaMinima}
            max={fechaMaxima}
            value={fechaInicio}
            onChange={(e) => onCambiarInicio(e.target.value)}
          />
        </label>

        <label className="barra-filtros__etiqueta">
          Fecha fin:
          <input
            className="barra-filtros__fecha"
            type="date"
            min={fechaMinima}
            max={fechaMaxima}
            value={fechaFin}
            onChange={(e) => onCambiarFin(e.target.value)}
          />
        </label>
        {children}
        <BotonAccion texto={textoGenerar} variante="azul" onClick={onGenerar} />
        {/* En celular el PDF está en la fila de arriba */}
        <span className="barra-filtros__pdf-escritorio">
          <BotonAccion texto="Descargar PDF" variante="verde" onClick={onDescargarPdf} />
        </span>
      </div>
    </div>
  );
}