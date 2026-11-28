import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import Funcionarios from "./pages/Funcionarios";
import Recintos from "./pages/Recintos";
import Bitacora from "./pages/Bitacora";
import Inventario from "../funcionario/pages/Inventario";
import Alumnos from "./pages/Alumnos";

// Rutas de la vista del administrador; todas cuelgan de /admin y comparten la barra lateral
export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="funcionarios" replace />} />
        <Route path="funcionarios" element={<Funcionarios />} />
        <Route path="recintos" element={<Recintos />} />
        {/* El administrador consulta el inventario sin poder registrar ni corregir objetos */}
        <Route path="inventario" element={<Inventario soloLectura />} />
        <Route path="alumnos" element={<Alumnos />} />
        <Route path="bitacora" element={<Bitacora />} />
      </Route>
    </Routes>
  );
}
