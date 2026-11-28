import { Router } from "express";
import { authMiddleware, authorizeRoles } from "../middleware/auth.middleware.js";
import { visualizarAlumnosController, obtenerAlumnoController, asignarStrikeController, desbloquearAlumnoController } from "../controllers/alumno.controller.js";

const router = Router();

router.use(authMiddleware);

// Listado y ficha: el funcionario los consulta antes de sancionar y el administrador para atender en Rectoría
router.get("/", authorizeRoles("Funcionario", "Administrador"), visualizarAlumnosController);
router.get("/:id", authorizeRoles("Funcionario", "Administrador"), obtenerAlumnoController);
// Solo el funcionario asigna strikes; el administrador no sanciona (RF32)
router.post("/:id/strikes", authorizeRoles("Funcionario"), asignarStrikeController);
// Solo Rectoría desbloquea una cuenta bloqueada por tres strikes (RF41)
router.patch("/:id/desbloquear", authorizeRoles("Administrador"), desbloquearAlumnoController);

export default router;
