import { useState, useEffect } from "react";
import { FaChevronLeft } from "react-icons/fa";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import BotonAccion from "../../components/BotonAccion";
import Pestanas from "../../components/Pestanas";
import TablaUsuarios from "../../components/TablaUsuarios";
import Modal from "../../components/Modal";
import FormularioUsuario from "../../components/FormularioUsuario";
import HistorialCambios from "../../components/HistorialCambios";
import Aviso from "../../components/Aviso";
import Loading from "../../components/Loading";
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
} from "../../api/usuarios";
import "./GestionUsuarios.css";

const PESTANAS = ["Lista de usuarios", "Historial de cambios"];

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [pestana, setPestana] = useState(PESTANAS[0]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const reemplazar = (actualizado) =>
    setUsuarios((lista) => lista.map((u) => (u.id === actualizado.id ? actualizado : u)));

  const cambiarEstado = async (id) => {
    const usuario = usuarios.find((u) => u.id === id);
    const nuevoEstado = usuario.estado === "Activo" ? "Inactivo" : "Activo";
    try {
      reemplazar(await cambiarEstadoUsuario(id, nuevoEstado));
      setError("");
    } catch (e) {
      setError(e.message); // por ejemplo, el 409 de desactivarse a sí mismo
    }
  };

  const abrirAgregar = () => {
    setUsuarioEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (id) => {
    setUsuarioEditando(usuarios.find((usuario) => usuario.id === id));
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setUsuarioEditando(null);
  };

  const guardarUsuario = async (datos) => {
    try {
      if (usuarioEditando) {
        reemplazar(await actualizarUsuario(usuarioEditando.id, datos));
      } else {
        const nuevo = await crearUsuario(datos);
        setUsuarios((lista) => [...lista, nuevo]);
      }
      cerrarModal();
    } catch (e) {
      return e.message; // el formulario lo muestra
    }
  };

  const enHistorial = pestana === PESTANAS[1];

  return (
    <>
      <EncabezadoPagina
        titulo={
          <span className="usuarios__titulo">
            {enHistorial ? (
              <>
                <span className="usuarios__titulo-escritorio">Usuarios</span>
                <span className="usuarios__titulo-celular">Historial de usuarios</span>
              </>
            ) : (
              "Usuarios"
            )}
          </span>
        }
      />
      {/* Flecha para regresar a la lista (solo en celular) */}
      {enHistorial && (
        <button
          type="button"
          className="usuarios__volver"
          aria-label="Volver a la lista de usuarios"
          onClick={() => setPestana(PESTANAS[0])}
        >
          <FaChevronLeft />
        </button>
      )}
      <Pestanas opciones={PESTANAS} activa={pestana} onCambiar={setPestana} />
      <Aviso mensaje={error} onCerrar={() => setError("")} />

      {pestana === PESTANAS[0] && (
        <>
          <div className="usuarios__barra">
            <h2 className="usuarios__subtitulo">Lista usuarios</h2>
            <div className="usuarios__ver-historial">
              <BotonAccion
                texto="Ver historial"
                variante="turquesa"
                onClick={() => setPestana(PESTANAS[1])}
              />
            </div>
            <div className="usuarios__agregar">
              <BotonAccion
                texto="Agregar usuario"
                variante="azul"
                activo={modalAbierto && !usuarioEditando}
                onClick={abrirAgregar}
              />
            </div>
          </div>
          {cargando ? (
            <Loading mensaje="Cargando usuarios..." />
          ) : (
            <TablaUsuarios
              usuarios={usuarios}
              onEditar={abrirEditar}
              onCambiarEstado={cambiarEstado}
            />
          )}
        </>
      )}

      {pestana === PESTANAS[1] && <HistorialCambios />}

      {modalAbierto && (
        <Modal
          titulo={usuarioEditando ? "Editar usuario" : "Agregar usuario"}
          onCerrar={cerrarModal}
        >
          <FormularioUsuario
            usuario={usuarioEditando}
            onGuardar={guardarUsuario}
            onCancelar={cerrarModal}
          />
        </Modal>
      )}
    </>
  );
}