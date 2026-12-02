import { useEffect, useState } from "react";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import BotonAccion from "../../components/BotonAccion";
import Pestanas from "../../components/Pestanas";
import TablaEntradaGastos from "../../components/TablaEntradaGastos";
import TotalVenta from "../../components/TotalVenta";
import Modal from "../../components/Modal";
import FormularioEntradaGasto from "../../components/FormularioEntradaGasto";
import Aviso from "../../components/Aviso";
import Loading from "../../components/Loading";
import Paginacion from "../../components/Paginacion";
import { listarGastos, crearGasto } from "../../api/gastos";
import { listarProductos, actualizarProducto } from "../../api/inventario";
import useEsMovil from "../../hooks/useEsMovil";
import "./EntradaGastos.css";

const COMPRA = "Compra de mercancía";
const GASTO = "Gasto general";
const FILTROS = ["Todos", COMPRA, GASTO];
const TIPO_API = { [COMPRA]: "entrada", [GASTO]: "gasto" }; // "Todos" = sin filtro
const REGISTROS_POR_PAGINA = 10; // escritorio y tablet
const REGISTROS_POR_PAGINA_MOVIL = 5; // celular

// Convierte lo que manda el backend a lo que ya usa la tabla
const adaptarGasto = (g) => ({
  id: g.id_gasto,
  codigo: g.codigo,
  fechaHora: g.fecha ? g.fecha.slice(0, 16).replace("T", " ") : "",
  tipo: g.tipo === "entrada" ? COMPRA : GASTO,
  concepto: g.concepto ?? "",
  importe: Number(g.monto), // el backend lo manda como texto
  registro: g.id_usuario ?? "", // el backend solo manda el id, no el nombre
  estado: "Activo", // el backend no maneja registros anulados
});

// Convierte un producto del backend a lo que usa el formulario de compra
const adaptarProducto = (p) => ({
  id: p.id_producto,
  nombre: p.nombre,
  stock: p.stock,
  precioActual: Number(p.precio),
});

export default function EntradaGastos() {
  const [registros, setRegistros] = useState([]);
  const [productos, setProductos] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtro, setFiltro] = useState("Todos");
  const [aviso, setAviso] = useState({ mensaje: "", tipo: "error" });
  // Cada vez que cambia, se vuelven a pedir los datos
  const [recarga, setRecarga] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const esMovil = useEsMovil();
  const porPagina = esMovil ? REGISTROS_POR_PAGINA_MOVIL : REGISTROS_POR_PAGINA;

  // Registros: se piden al abrir, al cambiar de pestaña y tras guardar
  useEffect(() => {
    async function cargar() {
      setCargando(true);
      try {
        const respuesta = await listarGastos({ tipo: TIPO_API[filtro], limit: 100 });
        setRegistros(respuesta.items.map(adaptarGasto));
      } catch (e) {
        setAviso({ mensaje: e.message, tipo: "error" });
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [filtro, recarga]);

  // Productos activos para el formulario de compra (stock y precio al día)
  useEffect(() => {
    async function cargar() {
      try {
        const prods = await listarProductos({ limit: 100 });
        setProductos(prods.map(adaptarProducto));
      } catch (e) {
        setAviso({ mensaje: e.message, tipo: "error" });
      }
    }
    cargar();
  }, [recarga]);

  /// Paginación en el navegador sobre los registros cargados
  const totalPaginas = Math.max(1, Math.ceil(registros.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const registrosPagina = registros.slice(
    (paginaActual - 1) * porPagina,
    paginaActual * porPagina
  );

  // El total usa todos los registros del filtro, no solo la página visible
  const totalMostrado = Number(
    registros.reduce((suma, registro) => suma + registro.importe, 0).toFixed(2)
  );

  const cambiarFiltro = (nuevoFiltro) => {
    setFiltro(nuevoFiltro);
    setPagina(1);
  };

  const abrirAgregar = () => setModalAbierto(true);
  const cerrarModal = () => setModalAbierto(false);

  // Sin try/catch a propósito: si falla, el error llega al formulario y él lo muestra
  const guardarRegistro = async (datos) => {
    if (datos.tipo === COMPRA) {
      await crearGasto({
        tipo: "entrada",
        concepto: datos.concepto,
        detalles: datos.productos.map((p) => ({
          id_producto: p.id,
          cantidad: p.cantidad,
          costo_u: p.costo,
        })),
      });

      // El backend ya sumó el stock; el precio de venta se actualiza aparte
      const conPrecioNuevo = datos.productos.filter((p) => {
        const actual = productos.find((x) => x.id === p.id);
        return actual && actual.precioActual !== p.precioNuevo;
      });
      try {
        await Promise.all(
          conPrecioNuevo.map((p) => actualizarProducto(p.id, { precio: p.precioNuevo }))
        );
      } catch (e) {
        cerrarModal();
        setPagina(1);
        setRecarga((n) => n + 1);
        setAviso({
          mensaje:
            "La compra se registró, pero no se pudo actualizar el precio de algún producto: " +
            e.message,
          tipo: "error",
        });
        return;
      }
    } else {
      await crearGasto({
        tipo: "gasto",
        concepto: datos.concepto,
        monto: datos.importe,
      });
    }

    cerrarModal();
    setPagina(1); // el registro nuevo aparece al inicio
    setRecarga((n) => n + 1);
    setAviso({ mensaje: "Registro guardado correctamente.", tipo: "exito" });
  };

  return (
    <>
      <Aviso
        mensaje={aviso.mensaje}
        tipo={aviso.tipo}
        onCerrar={() => setAviso({ mensaje: "", tipo: "error" })}
      />
      <EncabezadoPagina titulo="Entradas y Gastos" />
      <Pestanas opciones={FILTROS} activa={filtro} onCambiar={cambiarFiltro} />
      <div className="entrada-gastos__barra">
        <BotonAccion
          texto="Agregar registro"
          variante="verde"
          onClick={abrirAgregar}
        />
      </div>
      {cargando ? (
        <Loading />
      ) : (
        <>
          <TablaEntradaGastos registros={registrosPagina} />
          {registros.length > 0 && (
            <Paginacion
              pagina={paginaActual}
              totalPaginas={totalPaginas}
              onCambiar={setPagina}
            />
          )}
          <div className="entrada-gastos__resumen">
            <TotalVenta etiqueta="Total mostrado" monto={totalMostrado} destacado />
          </div>
        </>
      )}
      {modalAbierto && (
        <Modal titulo="Agregar registro" onCerrar={cerrarModal}>
          <FormularioEntradaGasto
            productosDisponibles={productos}
            onGuardar={guardarRegistro}
            onCancelar={cerrarModal}
          />
        </Modal>
      )}
    </>
  );
}