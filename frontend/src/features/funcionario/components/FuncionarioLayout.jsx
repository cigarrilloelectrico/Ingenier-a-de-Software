import { useState } from "react";
import { Outlet } from "react-router-dom";
import {
  ArchiveBoxIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  ChatBubbleLeftRightIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";
import Sidebar from "../../../components/Sidebar";
import CambiarPasswordTemporal from "./CambiarPasswordTemporal";
import { useSesion } from "../../../hooks/useSesion";

const ICONO_INVENTARIO = <ArchiveBoxIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_COINCIDENCIAS = <MagnifyingGlassIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_ALUMNOS = <AcademicCapIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_FORO = <ChatBubbleLeftRightIcon className="h-5 w-5" strokeWidth={1.8} />;
const ICONO_CITACIONES = <CalendarDaysIcon className="h-5 w-5" strokeWidth={1.8} />;

const ENLACES = [
  { ruta: "/funcionario/inventario", texto: "Inventario", icono: ICONO_INVENTARIO },
  { ruta: "/funcionario/foro", texto: "Foro de avisos", icono: ICONO_FORO },
  { ruta: "/funcionario/coincidencias", texto: "Coincidencias", icono: ICONO_COINCIDENCIAS },
  { ruta: "/funcionario/citaciones", texto: "Citaciones", icono: ICONO_CITACIONES },
  { ruta: "/funcionario/alumnos", texto: "Alumnos", icono: ICONO_ALUMNOS },
];

export default function FuncionarioLayout() {
  const { usuario, revisando, cerrarSesion } = useSesion("Funcionario");
  const [passwordCambiada, setPasswordCambiada] = useState(false);

  if (revisando) return null;

  const debeCambiarPassword = usuario.passwordTemporal && !passwordCambiada;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar rol="Funcionario" enlaces={ENLACES} usuario={usuario} onCerrarSesion={cerrarSesion} />
      <div className="flex-1 overflow-x-hidden">
        {!debeCambiarPassword && <Outlet />}
      </div>
      {debeCambiarPassword && (
        <CambiarPasswordTemporal onCambiada={() => setPasswordCambiada(true)} onCerrarSesion={cerrarSesion} />
      )}
    </div>
  );
}