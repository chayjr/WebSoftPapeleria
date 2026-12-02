import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaHome, FaLock, FaBars, FaTimes } from "react-icons/fa";
import { MODULOS, puede } from "../../permisos";
import { obtenerUsuario } from "../../api/auth";
import "./MenuLateral.css";

export default function MenuLateral({ usuario, onCerrarSesion = () => {} }) {
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);
  // Solo se usa en pantallas pequeñas: abre y cierra el panel del menú
  const [menuAbierto, setMenuAbierto] = useState(false);
  const sesion = obtenerUsuario();

  return (
    <>
      {menuAbierto && (
        <div className="menu-lateral__fondo" onClick={() => setMenuAbierto(false)} />
      )}
      <aside className={menuAbierto ? "menu-lateral menu-lateral--abierto" : "menu-lateral"}>
        <div className="menu-lateral__encabezado">
          <h2 className="menu-lateral__titulo">PAPELERÍA JAYA</h2>
          <button
            type="button"
            className="menu-lateral__hamburguesa"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            {menuAbierto ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <div
          className={
            menuAbierto
              ? "menu-lateral__contenido menu-lateral__contenido--abierto"
              : "menu-lateral__contenido"
          }
        >
          {[{ texto: "INICIO", ruta: "/inicio", icono: FaHome }, ...MODULOS].map((opcion) => {
            const Icono = opcion.icono;
            const permitido = opcion.ruta === "/inicio" || puede(sesion, opcion);

            if (!permitido) {
              return (
                <span
                  key={opcion.ruta}
                  className="menu-lateral__item menu-lateral__item--bloqueado"
                  aria-disabled="true"
                  title="No tienes permiso"
                >
                  <FaLock /> {opcion.texto}
                </span>
              );
            }
            return (
              <NavLink
                key={opcion.ruta}
                to={opcion.ruta}
                onClick={() => setMenuAbierto(false)}
                className={({ isActive }) =>
                  isActive
                    ? "menu-lateral__item menu-lateral__item--activo"
                    : "menu-lateral__item"
                }
              >
                <Icono /> {opcion.texto}
              </NavLink>
            );
          })}

          <div className="menu-lateral__usuario-contenedor">
            {menuUsuarioAbierto && (
              <button
                type="button"
                className="menu-lateral__cerrar"
                onClick={onCerrarSesion}
              >
                <FaSignOutAlt /> CERRAR SESIÓN
              </button>
            )}
            <button
              type="button"
              className="menu-lateral__usuario"
              aria-expanded={menuUsuarioAbierto}
              onClick={() => setMenuUsuarioAbierto(!menuUsuarioAbierto)}
            >
              <FaUser /> {usuario}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}