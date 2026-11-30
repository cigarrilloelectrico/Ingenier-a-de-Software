import { Navigate, Route, Routes } from "react-router-dom";
import FuncionarioLayout from "./components/FuncionarioLayout";
import Inventario from "./pages/Inventario";
import Coincidencias from "./pages/Coincidencias";
import Alumnos from "./pages/Alumnos";
import Foro from "./pages/Foro";
import Citaciones from "./pages/Citaciones";

export default function FuncionarioRoutes() {
  return (
    <Routes>
      <Route element={<FuncionarioLayout />}>
        <Route index element={<Navigate to="inventario" replace />} />
        <Route path="inventario" element={<Inventario />} />
        <Route path="coincidencias" element={<Coincidencias />} />
        <Route path="citaciones" element={<Citaciones />} />
        <Route path="alumnos" element={<Alumnos />} />
        <Route path="foro" element={<Foro />} />
      </Route>
    </Routes>
  );
}