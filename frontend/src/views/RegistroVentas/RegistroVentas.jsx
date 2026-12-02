import { useState, useEffect, useRef } from "react";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import BarraBusqueda from "../../components/BarraBusqueda";
import TablaVenta from "../../components/TablaVenta";
import TotalVenta from "../../components/TotalVenta";
import MetodoPago from "../../components/MetodoPago";
import BotonAccion from "../../components/BotonAccion";
import CampoImporte from "../../components/CampoImporte";
import Aviso from "../../components/Aviso";
import { listarProductos } from "../../api/inventario";
import { crearVenta } from "../../api/ventas";
import "./RegistroVentas.css";

const MAX_CANTIDAD = 999;
const IMPORTE_VALIDO = /^(0|[1-9]\d*)(\.\d{1,2})?$/;
const MAX_IMPORTE = 99999999.99;
const MIN_CARACTERES_SUGERENCIA = 2;
const MAX_SUGERENCIAS = 6;
const ESPERA_SUGERENCIAS = 300; // milisegundos sin escribir antes de buscar

// Convierte el producto del backend a la línea que usa la tabla
const adaptarProducto = (p) => ({
  id: p.id_producto,
  codigo: p.codigo,
  nombre: p.nombre,
  precio: Number(p.precio), // el backend lo manda como texto: "5.00"
});

export default function RegistroVentas() {
  const [busqueda, setBusqueda] = useState("");
  const [sugerencias, setSugerencias] = useState([]);
  const [productosVenta, setProductosVenta] = useState([]);
  const [metodoPago, setMetodoPago] = useState("");
  const [importeRecibido, setImporteRecibido] = useState("");
  const [aviso, setAviso] = useState({ mensaje: "", tipo: "error" });
  // Evita doble clic mientras se espera al backend (un doble clic en Registrar duplicaría la venta)
  const [ocupado, setOcupado] = useState(false);
  const listaRef = useRef(null);

  const mostrarError = (e) => setAviso({ mensaje: e.message, tipo: "error" });

  const total = Number(
    productosVenta
      .reduce((suma, p) => suma + p.cantidad * p.precio, 0)
      .toFixed(2)
  );

  const cambio = Math.max(0, Number((Number(importeRecibido || 0) - total).toFixed(2)));

  // Sugerencias mientras se escribe: espera 300 ms sin teclear y descarta respuestas viejas
  useEffect(() => {
    const texto = busqueda.trim();
    if (texto.length < MIN_CARACTERES_SUGERENCIA) return;

    let vigente = true;
    const espera = setTimeout(async () => {
      try {
        const productos = await listarProductos({ buscar: texto, limit: MAX_SUGERENCIAS });
        if (vigente) {
          setSugerencias(productos.map((p) => ({ ...adaptarProducto(p), stock: p.stock })));
        }
      } catch {
        if (vigente) setSugerencias([]);
      }
    }, ESPERA_SUGERENCIAS);

    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [busqueda]);

  // Al agregar un producto, la lista vuelve al inicio, donde queda el nuevo
  useEffect(() => {
    const lista = listaRef.current;
    if (lista) lista.scrollTop = 0;
  }, [productosVenta.length]);

  // Suma el producto a la venta (o aumenta su cantidad si ya estaba)
  const incorporarProducto = (encontrado) => {
    const yaAgregado = productosVenta.find((p) => p.id === encontrado.id);
    if (yaAgregado) {
      if (yaAgregado.cantidad >= MAX_CANTIDAD) {
        setAviso({
          mensaje: "La cantidad máxima por producto es " + MAX_CANTIDAD,
          tipo: "error",
        });
        return;
      }
      setProductosVenta(
        productosVenta.map((p) =>
          p.id === encontrado.id ? { ...p, cantidad: p.cantidad + 1 } : p
        )
      );
    } else {
      // El producto nuevo va al inicio de la lista
      setProductosVenta([
        {
          id: encontrado.id,
          codigo: encontrado.codigo,
          nombre: encontrado.nombre,
          precio: encontrado.precio,
          cantidad: 1,
        },
        ...productosVenta,
      ]);
    }
    setBusqueda("");
    setSugerencias([]);
  };

  // Botón Agregar o Enter: busca por lo escrito
  const agregarProducto = async () => {
    if (ocupado) return;

    const texto = busqueda.trim();
    if (!texto) {
      setAviso({
        mensaje: "Escribe el nombre o el código del producto",
        tipo: "error",
      });
      return;
    }

    setOcupado(true);
    try {
      const resultados = await listarProductos({ buscar: texto, limit: 10 });
      // Si el texto es un código exacto, ese gana; si no, el primero de la lista
      const producto =
        resultados.find((p) => p.codigo.toLowerCase() === texto.toLowerCase()) ??
        resultados[0];
      if (!producto) {
        setAviso({ mensaje: "Producto no encontrado", tipo: "error" });
        return;
      }
      incorporarProducto(adaptarProducto(producto));
    } catch (e) {
      mostrarError(e);
    } finally {
      setOcupado(false);
    }
  };

  // Clic o Enter sobre una sugerencia: el producto ya está cargado, no hace falta buscar de nuevo
  const elegirSugerencia = (sugerencia) => {
    if (ocupado) return;
    setAviso({ mensaje: "", tipo: "error" });
    incorporarProducto(sugerencia);
  };

  const eliminarProducto = (id) => {
    setProductosVenta(productosVenta.filter((p) => p.id !== id));
  };

  const cambiarCantidad = (id, valor) => {
    const cantidad = Number(valor);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_CANTIDAD) {
      return;
    }
    setProductosVenta(
      productosVenta.map((p) => (p.id === id ? { ...p, cantidad } : p))
    );
  };

  const cancelarVenta = () => {
    setProductosVenta([]);
    setMetodoPago("");
    setBusqueda("");
    setSugerencias([]);
    setImporteRecibido("");
  };

  const registrarVenta = async () => {
    if (ocupado) return;

    if (productosVenta.length === 0) {
      setAviso({ mensaje: "Agrega al menos un producto", tipo: "error" });
      return;
    }
    if (!metodoPago) {
      setAviso({ mensaje: "Elige un método de pago", tipo: "error" });
      return;
    }
    if (!IMPORTE_VALIDO.test(importeRecibido)) {
      setAviso({
        mensaje: "El importe recibido debe ser un número con máximo 2 decimales",
        tipo: "error",
      });
      return;
    }
    if (Number(importeRecibido) > MAX_IMPORTE) {
      setAviso({
        mensaje: "El importe recibido no puede ser mayor a 99999999.99",
        tipo: "error",
      });
      return;
    }
    if (Number(importeRecibido) < total) {
      setAviso({
        mensaje: "El importe recibido debe ser igual o mayor al total",
        tipo: "error",
      });
      return;
    }

    setOcupado(true);
    try {
      const venta = await crearVenta({
        detalles: productosVenta.map((p) => ({
          id_producto: p.id,
          cantidad: p.cantidad,
        })),
      });

      // El total real lo calcula el backend con los precios de la base de datos
      const totalReal = Number(venta.total);
      const cambioReal = Math.max(
        0,
        Number((Number(importeRecibido) - totalReal).toFixed(2))
      );

      cancelarVenta();
      setAviso({
        mensaje:
          "Venta " + venta.codigo + " registrada por $ " + totalReal + ". Cambio: $ " + cambioReal,
        tipo: "exito",
      });
    } catch (e) {
      mostrarError(e); // ej. "Stock insuficiente de Cuaderno A5: quedan 6"
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <EncabezadoPagina titulo="Ventas" />
      <Aviso
        mensaje={aviso.mensaje}
        tipo={aviso.tipo}
        onCerrar={() => setAviso({ mensaje: "", tipo: "error" })}
      />
      <BarraBusqueda
        valor={busqueda}
        onCambiar={setBusqueda}
        onAgregar={agregarProducto}
        sugerencias={
          busqueda.trim().length >= MIN_CARACTERES_SUGERENCIA ? sugerencias : []
        }
        onElegir={elegirSugerencia}
      />
      <h2 className="ventas__subtitulo">Productos seleccionados</h2>
      <div className="ventas__lista" ref={listaRef}>
        <TablaVenta
          productos={productosVenta}
          onEliminar={eliminarProducto}
          onCambiarCantidad={cambiarCantidad}
        />
      </div>
      <div className="ventas__resumen">
        <TotalVenta etiqueta="TOTAL" monto={total} destacado />
        <MetodoPago
          opciones={["Efectivo"]}
          seleccionado={metodoPago}
          onCambiar={setMetodoPago}
        />
        <CampoImporte
          etiqueta="Importe recibido"
          valor={importeRecibido}
          onCambio={setImporteRecibido}
        />
        <TotalVenta etiqueta="Cambio" monto={cambio} />
        <div className="ventas__acciones">
          <BotonAccion texto="Registrar venta" variante="verde" onClick={registrarVenta} />
          <BotonAccion texto="Cancelar venta" variante="naranja" onClick={cancelarVenta} />
        </div>
      </div>
    </>
  );
}