import { Router } from "express";
import { subirFotos } from "../middleware/upload.middleware.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.middleware.js";
import {
  visualizarInventarioController,
  registrarObjetoController,
  actualizarObjetoController,
} from "../controllers/inventario.controller.js";

const router = Router();

// El alumno nunca ve el inventario (antifraude)
router.use(authMiddleware);

// Consulta: el funcionario y el administrador; el administrador solo mira, para supervisar los recintos (RF32)
router.get("/", authorizeRoles("Funcionario", "Administrador"), visualizarInventarioController);
// Registrar y corregir objetos es solo del funcionario: queda a su nombre y el administrador no opera objetos (RF32)
router.post("/", authorizeRoles("Funcionario"), subirFotos, registrarObjetoController);
router.patch("/:id", authorizeRoles("Funcionario"), actualizarObjetoController);

export default router;
