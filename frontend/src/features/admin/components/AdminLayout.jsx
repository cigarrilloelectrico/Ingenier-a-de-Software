import { Outlet } from "react-router-dom";
import { UsersIcon, MapPinIcon, ArchiveBoxIcon, AcademicCapIcon, ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import Sidebar from "../../../components/Sidebar";
import { useSesion } from "../../../hooks/useSesion";

const ICONO_FUNCIONARIOS = <UsersIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_RECINTOS = <MapPinIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_INVENTARIO = <ArchiveBoxIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_ALUMNOS = <AcademicCapIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_BITACORA = <ClipboardDocumentListIcon className="h-5 w-5" strokeWidth={1.8} />;

// Enlaces del menú del administrador; agregar aquí cada pantalla nueva
const ENLACES = [
  { ruta: "/admin/funcionarios", texto: "Funcionarios", icono: ICONO_FUNCIONARIOS },
  { ruta: "/admin/recintos", texto: "Recintos", icono: ICONO_RECINTOS },
  { ruta: "/admin/inventario", texto: "Inventario", icono: ICONO_INVENTARIO },
  { ruta: "/admin/alumnos", texto: "Alumnos", icono: ICONO_ALUMNOS },
  { ruta: "/admin/bitacora", texto: "Bitácora", icono: ICONO_BITACORA },
];

// Estructura de todas las pantallas del administrador: barra lateral + contenido
export default function AdminLayout() {
  const { usuario, revisando, cerrarSesion } = useSesion("Administrador");

  // Mientras se revisa la sesión no se muestra nada: así nadie ve una pantalla que no le corresponde
  if (revisando) return null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar rol="Administrador" enlaces={ENLACES} usuario={usuario} onCerrarSesion={cerrarSesion} />
      <div className="flex-1 overflow-x-hidden">
        <Outlet />
      </div>
    </div>
  );
}
