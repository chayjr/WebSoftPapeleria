import { useState } from "react";
import { FaEllipsisV } from "react-icons/fa";
import BotonAccion from "../BotonAccion";
import Etiqueta from "../Etiqueta";
import "./TablaUsuarios.css";

export default function TablaUsuarios({
  usuarios,
  onEditar = () => {},
  onCambiarEstado = () => {},
}) {
  // Usuario con el menú de 3 puntos abierto (solo en celular)
  const [menuId, setMenuId] = useState(null);

  const elegirOpcion = (accion, id) => {
    setMenuId(null);
    accion(id);
  };

  return (
    <div className="tabla-contenedor">
      <table className="tabla tabla-usuarios">
        <thead>
          <tr>
            <th className="columna-id">ID</th>
            <th>NOMBRE</th>
            <th>TELÉFONO (ACCESO)</th>
            <th>ROL</th>
            <th>PRIVILEGIOS (QUÉ PUEDE VER)</th>
            <th>ESTADO</th>
            <th>ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr
              key={usuario.id}
              className={usuario.estado === "Activo" ? undefined : "tabla-usuarios__inactivo"}
            >
              <td className="columna-id">{usuario.id}</td>
              <td className="tabla-usuarios__nombre">
                <span className="tabla-usuarios__texto-nombre">{usuario.nombre}</span>
                <span className="tabla-usuarios__solo-lista tabla-usuarios__telefono">
                  Tel. {usuario.telefono}
                </span>
                <span className="tabla-usuarios__solo-lista">
                  Rol: {usuario.rol} · Privilegios: {usuario.privilegios.join(", ") || "Ninguno"}
                </span>
              </td>
              <td className="tabla-usuarios__oculto">{usuario.telefono}</td>
              <td className="tabla-usuarios__oculto">{usuario.rol}</td>
              <td className="tabla-usuarios__oculto">
                <div className="tabla-usuarios__etiquetas">
                  {usuario.privilegios.map((privilegio) => (
                    <Etiqueta key={privilegio} texto={privilegio} variante="azul" />
                  ))}
                </div>
              </td>
              <td className="tabla-usuarios__estado">
                <Etiqueta
                  texto={usuario.estado}
                  variante={usuario.estado === "Activo" ? "verde" : "gris"}
                />
              </td>
              <td className="tabla-usuarios__opciones">
                <div className="tabla-usuarios__acciones">
                  <BotonAccion
                    texto="Editar"
                    variante="verde"
                    onClick={() => onEditar(usuario.id)}
                  />
                  <BotonAccion
                    texto={usuario.estado === "Activo" ? "Desactivar" : "Reactivar"}
                    variante={usuario.estado === "Activo" ? "naranja" : "azul"}
                    onClick={() => onCambiarEstado(usuario.id)}
                  />
                </div>
                <div
                  className="tabla-usuarios__menu"
                  onKeyDown={(e) => e.key === "Escape" && setMenuId(null)}
                >
                  <button
                    type="button"
                    className="tabla-usuarios__puntos"
                    aria-label={"Opciones de " + usuario.nombre}
                    aria-expanded={menuId === usuario.id}
                    onClick={() => setMenuId(menuId === usuario.id ? null : usuario.id)}
                  >
                    <FaEllipsisV />
                  </button>
                  {menuId === usuario.id && (
                    <>
                      <div className="tabla-usuarios__fuera" onClick={() => setMenuId(null)} />
                      <div className="tabla-usuarios__desplegable">
                        <BotonAccion
                          texto="Editar"
                          variante="verde"
                          onClick={() => elegirOpcion(onEditar, usuario.id)}
                        />
                        <BotonAccion
                          texto={usuario.estado === "Activo" ? "Desactivar" : "Reactivar"}
                          variante={usuario.estado === "Activo" ? "naranja" : "azul"}
                          onClick={() => elegirOpcion(onCambiarEstado, usuario.id)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}