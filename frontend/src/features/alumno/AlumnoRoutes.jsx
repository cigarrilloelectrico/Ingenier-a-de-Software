import { Navigate, Route, Routes, useOutletContext } from "react-router-dom";
import AlumnoLayout from "./components/AlumnoLayout";
import CrearAviso from "./pages/CrearAviso";
import MisAvisos from "./pages/MisAvisos";
import PerfilAlumno from "./pages/PerfilAlumno";

function InicioAlumno() {
  const { usuario } = useOutletContext();
  const perfilCompleto = usuario?.rut && usuario?.nombre && usuario?.apellidos && usuario?.carreraId && usuario?.fotoUrl;

  return <Navigate to={perfilCompleto ? "mis-avisos" : "perfil"} replace />;
}

export default function AlumnoRoutes() {
  return (
    <Routes>
      <Route element={<AlumnoLayout />}>
        <Route index element={<InicioAlumno />} />
        <Route path="crear-aviso" element={<CrearAviso />} />
        <Route path="mis-avisos" element={<MisAvisos />} />
        <Route path="perfil" element={<PerfilAlumno />} />
      </Route>
    </Routes>
  );
}