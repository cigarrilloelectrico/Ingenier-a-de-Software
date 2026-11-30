import { Router } from "express";
import {
  crearCitacionController,
  obtenerCitacionesVigentesController,
  resolverCitacionController,
} from "../controllers/citacion.controller.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeRoles("Funcionario"));

router.post("/", crearCitacionController);
router.get("/", obtenerCitacionesVigentesController);
router.patch("/:id/resolver", resolverCitacionController);

export default router;