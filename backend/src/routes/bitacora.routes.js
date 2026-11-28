import { Router } from "express";
import { authMiddleware, authorizeRoles } from "../middleware/auth.middleware.js";
import { visualizarBitacoraController } from "../controllers/bitacora.controller.js";

const router = Router();

// Toda ruta de la bitácora requiere sesión activa
router.use(authMiddleware);

// Solo Rectoría consulta la bitácora; es de solo lectura
router.get("/", authorizeRoles("Administrador"), visualizarBitacoraController);

export default router;
