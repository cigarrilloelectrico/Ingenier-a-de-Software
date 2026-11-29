import { Navigate, Route, Routes } from "react-router-dom";
import AlumnoLayout from "./components/AlumnoLayout";
import CrearAviso from "./pages/CrearAviso";
import MisAvisos from "./pages/MisAvisos";

export default function AlumnoRoutes() {
  return (
    <Routes>
      <Route element={<AlumnoLayout />}>
        <Route index element={<Navigate to="crear-aviso" replace />} />
        <Route path="crear-aviso" element={<CrearAviso />} />
        <Route path="mis-avisos" element={<MisAvisos />} />
      </Route>
    </Routes>
  );
}