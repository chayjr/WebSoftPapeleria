import { useState, useEffect } from "react";
import BarraFiltros from "../BarraFiltros";
import FiltroSelect from "../FiltroSelect";
import TablaHistorial from "../TablaHistorial";
import DatoResumen from "../DatoResumen";
import Aviso from "../Aviso";
import Loading from "../Loading";
import Paginacion from "../Paginacion";
import { listarUsuarios } from "../../api/usuarios";
import {
  listarHistorial,
  listarHistorialCompleto,
  MOVIMIENTOS_POR_PAGINA,
} from "../../api/historial";
import { descargarHistorialPdf } from "../../pdf/historialPdf";

const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const FECHA_MINIMA = "2000-01-01";

// texto que ve el usuario -> valor que entiende el backend
const ACCIONES = { Todas: null, Insertó: "insertar", Actualizó: "actualizar" };
const TABLAS = {
  Todas: null,
  Productos: "tbl_producto",
  Ventas: "tbl_venta",
  Usuarios: "tbl_usuarios",
  Gastos: "tbl_gasto",
};
const FILTROS_VISIBLES_INICIALES = {
  usuario: "Todos",
  accion: "Todas",
  tabla: "Todas",
  desde: "",
  hasta: "",
};

export default function HistorialCambios() {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [usuario, setUsuario] = useState("Todos");
  const [accion, setAccion] = useState("Todas");
  const [tabla, setTabla] = useState("Todas");
  const [usuarios, setUsuarios] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [descargando, setDescargando] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [filtrosActivos, setFiltrosActivos] = useState({});
  // Los mismos filtros, pero con los textos que ve el usuario (para el encabezado del PDF)
  const [filtrosVisibles, setFiltrosVisibles] = useState(FILTROS_VISIBLES_INICIALES);
  const [aviso, setAviso] = useState({ mensaje: "", tipo: "error" });

  const fechaMaxima = new Date().toLocaleDateString("en-CA");
  const totalPaginas = Math.max(1, Math.ceil(total / MOVIMIENTOS_POR_PAGINA));

  const consultar = async (filtros = {}, numeroPagina = 1) => {
    setCargando(true);
    try {
      const resultado = await listarHistorial({
        ...filtros,
        offset: (numeroPagina - 1) * MOVIMIENTOS_POR_PAGINA,
      });
      setMovimientos(resultado.items);
      setTotal(resultado.total);
      setFiltrosActivos(filtros);
      setPagina(numeroPagina);
    } catch (e) {
      setAviso({ mensaje: e.message, tipo: "error" });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    let vigente = true;
    async function cargarInicial() {
      try {
        const [lista, resultado] = await Promise.all([
          listarUsuarios().catch(() => []),
          listarHistorial({ offset: 0 }),
        ]);
        if (!vigente) return;
        setUsuarios(lista);
        setMovimientos(resultado.items);
        setTotal(resultado.total);
      } catch (e) {
        if (vigente) setAviso({ mensaje: e.message, tipo: "error" });
      } finally {
        if (vigente) setCargando(false);
      }
    }
    cargarInicial();
    return () => {
      vigente = false;
    };
  }, []);
  const nombreDe = (id) => usuarios.find((u) => u.id === id)?.nombre ?? id ?? "—";

  const filtrar = () => {
    const fechas = [fechaInicio, fechaFin].filter(Boolean);

    if (fechas.some((fecha) => !FECHA_VALIDA.test(fecha))) {
      setAviso({ mensaje: "Las fechas deben tener año de 4 dígitos", tipo: "error" });
      return;
    }
    if (fechas.some((fecha) => fecha < FECHA_MINIMA)) {
      setAviso({ mensaje: "Las fechas deben ser a partir del 01/01/2000", tipo: "error" });
      return;
    }
    if (fechas.some((fecha) => fecha > fechaMaxima)) {
      setAviso({ mensaje: "Las fechas no pueden ser futuras", tipo: "error" });
      return;
    }
    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
      setAviso({
        mensaje: "La fecha de inicio no puede ser mayor a la fecha fin",
        tipo: "error",
      });
      return;
    }

    setAviso({ mensaje: "", tipo: "error" });
    setFiltrosVisibles({ usuario, accion, tabla, desde: fechaInicio, hasta: fechaFin });
    consultar(
      {
        tabla: TABLAS[tabla],
        accion: ACCIONES[accion],
        id_usuario: usuarios.find((u) => u.nombre === usuario)?.id,
        desde: fechaInicio,
        hasta: fechaFin,
      },
      1
    );
  };

  // PDF con TODOS los movimientos de los filtros aplicados, no solo los de la página
  const descargarPdf = async () => {
    if (descargando || cargando) return;

    setDescargando(true);
    try {
      const completo = await listarHistorialCompleto(filtrosActivos);
      if (completo.items.length === 0) {
        setAviso({ mensaje: "No hay movimientos para descargar", tipo: "error" });
        return;
      }
      await descargarHistorialPdf({
        movimientos: completo.items,
        total: completo.total,
        filtros: filtrosVisibles,
        nombreDe,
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
      <BarraFiltros
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        fechaMinima={FECHA_MINIMA}
        fechaMaxima={fechaMaxima}
        textoGenerar="Filtrar"
        onCambiarInicio={setFechaInicio}
        onCambiarFin={setFechaFin}
        onGenerar={filtrar}
        onDescargarPdf={descargarPdf}
      >
        <FiltroSelect
          etiqueta="Usuario"
          valor={usuario}
          opciones={["Todos", ...usuarios.map((u) => u.nombre)]}
          onCambiar={setUsuario}
        />
        <FiltroSelect
          etiqueta="Acción"
          valor={accion}
          opciones={Object.keys(ACCIONES)}
          onCambiar={setAccion}
        />
        <FiltroSelect
          etiqueta="Tabla"
          valor={tabla}
          opciones={Object.keys(TABLAS)}
          onCambiar={setTabla}
        />
      </BarraFiltros>
       <h2 className="historial__subtitulo">Historial usuarios</h2>
      {cargando ? (
        <Loading mensaje="Cargando historial..." />
      ) : (
        <TablaHistorial
          movimientos={movimientos.map((m) => ({ ...m, usuario: nombreDe(m.idUsuario) }))}
        />
      )}

      {!cargando && total > 0 && (
        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          onCambiar={(numero) => consultar(filtrosActivos, numero)}
        />
      )}

      <DatoResumen etiqueta="Total de movimientos" valor={total} />
    </>
  );
}