import { Router } from "express";
import {
  crearAvisoController,
  cerrarAvisoController,
  obtenerMisAvisosController,
  obtenerCatalogosController,
  obtenerForoController,
  actualizarAvisoController,
  validarActualizacionAvisoController,
  verificarAvisoEditableController,
} from "../controllers/aviso.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { cerrarAvisoSchema, crearAvisoSchema } from "../schemas/aviso.schema.js";
import { subirFotoAviso } from "../middleware/upload.middleware.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.middleware.js";
import { validarIdAviso } from "../validations/aviso.validations.js";

const router = Router();
router.use(authMiddleware);


router.get("/catalogos", obtenerCatalogosController);
router.get("/mis-avisos", authorizeRoles("Alumno"), obtenerMisAvisosController);
router.get("/", authorizeRoles("Funcionario"), obtenerForoController);
router.post("/", authorizeRoles("Alumno"), subirFotoAviso, validate(crearAvisoSchema), crearAvisoController);
router.patch("/:id", authorizeRoles("Alumno"), validarIdAviso, verificarAvisoEditableController,
  subirFotoAviso, validarActualizacionAvisoController, actualizarAvisoController);
router.patch("/:id/cerrar", authorizeRoles("Alumno"), validarIdAviso, validate(cerrarAvisoSchema), cerrarAvisoController);

export default router;