import { Outlet } from "react-router-dom";
import { DocumentPlusIcon, ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import Sidebar from "../../../components/Sidebar";
import { useSesion } from "../../../hooks/useSesion";

const ICONO_CREAR_AVISO = <DocumentPlusIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_MIS_AVISOS = <ClipboardDocumentListIcon className="h-5 w-5" strokeWidth={1.8} />;

const ENLACES = [
  { ruta: "/alumno/mis-avisos", texto: "Mis avisos", icono: ICONO_MIS_AVISOS },
  { ruta: "/alumno/crear-aviso", texto: "Publicar aviso", icono: ICONO_CREAR_AVISO },
];

export default function AlumnoLayout() {
  const { usuario, revisando, cerrarSesion } = useSesion("Alumno");

  if (revisando) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar rol="Alumno" enlaces={ENLACES} usuario={usuario} onCerrarSesion={cerrarSesion} />
      <div className="flex-1 overflow-x-hidden">
        <Outlet context={{ usuario }} />
      </div>
    </div>
  );
}