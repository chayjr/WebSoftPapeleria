import { useState, useEffect } from "react";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import BarraFiltros from "../../components/BarraFiltros";
import BotonAccion from "../../components/BotonAccion";
import TablaReporte from "../../components/TablaReporte";
import TablaGastos from "../../components/TablaGastos";
import TablaBajoStock from "../../components/TablaBajoStock";
import DatoResumen from "../../components/DatoResumen";
import ResumenPeriodo from "../../components/ResumenPeriodo";
import Aviso from "../../components/Aviso";
import Loading from "../../components/Loading";
import Paginacion from "../../components/Paginacion";
import { obtenerReporte, obtenerBajoStock } from "../../api/reportes";
import { descargarReportePdf } from "../../pdf/reportePdf";
import useEsMovil from "../../hooks/useEsMovil";
import "./ReporteVentas.css";

const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const FECHA_MINIMA = "2000-01-01";

const REGISTROS_POR_PAGINA = 10; // escritorio y tablet
const REGISTROS_POR_PAGINA_MOVIL = 5; // celular

const contarPaginas = (lista, porPagina) =>
  Math.max(1, Math.ceil(lista.length / porPagina));

const PAGINAS_INICIALES = { ventas: 1, gastos: 1, bajoStock: 1 };


const sumar = (lista, campo) =>
  Number(lista.reduce((suma, registro) => suma + registro[campo], 0).toFixed(2));

export default function ReporteVentas() {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [bajoStock, setBajoStock] = useState([]);
  const [ventasReporte, setVentasReporte] = useState([]);
  const [gastosReporte, setGastosReporte] = useState([]);
  const [periodoReporte, setPeriodoReporte] = useState({ desde: "", hasta: "" });
  const [reporteGenerado, setReporteGenerado] = useState(false);
  const [paginas, setPaginas] = useState(PAGINAS_INICIALES);
  const [cargando, setCargando] = useState(true); // true: al abrir se carga el bajo stock
  const [descargando, setDescargando] = useState(false);
  const [mensajeCarga, setMensajeCarga] = useState("Cargando productos con bajo stock...");
  const [aviso, setAviso] = useState({ mensaje: "", tipo: "error" });

  const fechaMaxima = new Date().toLocaleDateString("en-CA");
  const esMovil = useEsMovil();
  const porPagina = esMovil ? REGISTROS_POR_PAGINA_MOVIL : REGISTROS_POR_PAGINA;

  // Al abrir la vista se carga solo la tabla de bajo stock
  useEffect(() => {
    async function cargar() {
      try {
        setBajoStock(await obtenerBajoStock());
      } catch (e) {
        setAviso({ mensaje: e.message, tipo: "error" });
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  // Los totales usan todos los registros del periodo, no solo la página visible
  const totalVendido = sumar(ventasReporte, "total");
  const totalGastado = sumar(gastosReporte, "monto");

  // Devuelve las filas de la página actual y el paginador de esa sección
  const paginar = (clave, lista) => {
    const totalPaginas = contarPaginas(lista, porPagina);
    const pagina = Math.min(paginas[clave], totalPaginas);
    const filas = lista.slice((pagina - 1) * porPagina, pagina * porPagina);
    const paginador = lista.length > 0 && (
      <Paginacion
        pagina={pagina}
        totalPaginas={totalPaginas}
        onCambiar={(numero) => setPaginas({ ...paginas, [clave]: numero })}
      />
    );
    return { filas, paginador };
  };

  const ventas = paginar("ventas", ventasReporte);
  const gastos = paginar("gastos", gastosReporte);
  const stock = paginar("bajoStock", bajoStock);

  const generarReporte = async () => {
    if (cargando) return;

    if (!fechaInicio || !fechaFin) {
      setAviso({ mensaje: "Elige la fecha de inicio y la fecha fin", tipo: "error" });
      return;
    }
    if (!FECHA_VALIDA.test(fechaInicio) || !FECHA_VALIDA.test(fechaFin)) {
      setAviso({ mensaje: "Las fechas deben tener año de 4 dígitos", tipo: "error" });
      return;
    }
    if (fechaInicio < FECHA_MINIMA || fechaFin < FECHA_MINIMA) {
      setAviso({ mensaje: "Las fechas deben ser a partir del 01/01/2000", tipo: "error" });
      return;
    }
    if (fechaInicio > fechaMaxima || fechaFin > fechaMaxima) {
      setAviso({ mensaje: "Las fechas no pueden ser futuras", tipo: "error" });
      return;
    }
    if (fechaInicio > fechaFin) {
      setAviso({
        mensaje: "La fecha de inicio no puede ser mayor a la fecha fin",
        tipo: "error",
      });
      return;
    }

    setAviso({ mensaje: "", tipo: "error" });
    setMensajeCarga("Generando reporte...");
    setCargando(true);
    try {
      // El bajo stock se actualiza junto con el reporte, para que el PDF lleve las existencias de hoy
      const [reporte, existencias] = await Promise.all([
        obtenerReporte(fechaInicio, fechaFin),
        obtenerBajoStock(),
      ]);
      setVentasReporte(reporte.ventas);
      setGastosReporte(reporte.gastos);
      setBajoStock(existencias);
      setPeriodoReporte({ desde: fechaInicio, hasta: fechaFin });
      setPaginas(PAGINAS_INICIALES);
      setReporteGenerado(true); // oculta bajo stock y muestra ventas y gastos
    } catch (e) {
      setAviso({ mensaje: e.message, tipo: "error" });
    } finally {
      setCargando(false);
    }
  };

  // Vuelve a la tabla de bajo stock, con las existencias al día
  const volverABajoStock = async () => {
    if (cargando) return;

    setAviso({ mensaje: "", tipo: "error" });
    setMensajeCarga("Cargando productos con bajo stock...");
    setCargando(true);
    try {
      setBajoStock(await obtenerBajoStock());
      setPaginas(PAGINAS_INICIALES);
      setReporteGenerado(false);
    } catch (e) {
      setAviso({ mensaje: e.message, tipo: "error" });
    } finally {
      setCargando(false);
    }
  };

  // PDF con todo el reporte generado (no solo la página visible) y el bajo stock
  const descargarPdf = async () => {
    if (cargando || descargando) return;

    if (!reporteGenerado) {
      setAviso({ mensaje: "Genera el reporte antes de descargar el PDF", tipo: "error" });
      return;
    }

    setDescargando(true);
    try {
      await descargarReportePdf({
        desde: periodoReporte.desde,
        hasta: periodoReporte.hasta,
        ventas: ventasReporte,
        gastos: gastosReporte,
        bajoStock,
      });
    } catch (e) {
      setAviso({ mensaje: e.message, tipo: "error" });
    } finally {
      setDescargando(false);
    }
  };

  return (
    <>
      <Aviso
        mensaje={aviso.mensaje}
        tipo={aviso.tipo}
        onCerrar={() => setAviso({ mensaje: "", tipo: "error" })}
      />
      <EncabezadoPagina titulo="Reportes" />
      <BarraFiltros
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        fechaMinima={FECHA_MINIMA}
        fechaMaxima={fechaMaxima}
        onCambiarInicio={setFechaInicio}
        onCambiarFin={setFechaFin}
        onGenerar={generarReporte}
        onDescargarPdf={descargarPdf}
      />

      {cargando ? (
        <Loading mensaje={mensajeCarga} />
      ) : reporteGenerado ? (
        <>
          <div className="reporte__volver">
            <BotonAccion
              texto="Volver a bajo stock"
              variante="azul"
              onClick={volverABajoStock}
            />
          </div>

          <h2 className="reporte__seccion">Ventas</h2>
          <TablaReporte ventas={ventas.filas} />
          {ventas.paginador}
          <DatoResumen etiqueta="Cantidad de ventas" valor={ventasReporte.length} />

          <h2 className="reporte__seccion">Gastos</h2>
          <TablaGastos gastos={gastos.filas} />
          {gastos.paginador}
          <DatoResumen etiqueta="Cantidad de gastos" valor={gastosReporte.length} />

          <ResumenPeriodo totalVendido={totalVendido} totalGastado={totalGastado} />
        </>
      ) : (
        <>
          <h2 className="reporte__seccion">Productos con bajo stock</h2>
          <TablaBajoStock productos={stock.filas} />
          {stock.paginador}
          <DatoResumen
            etiqueta="Productos con bajo stock"
            valor={bajoStock.length}
          />
        </>
      )}
    </>
  );
}