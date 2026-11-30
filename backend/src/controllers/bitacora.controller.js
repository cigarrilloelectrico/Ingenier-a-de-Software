import { visualizarBitacoraService } from "../services/bitacora.service.js";
import { handleSuccess, handleErrorClient, handleErrorServer } from "../handlers/responseHandlers.js";
import { validateBitacoraQuery } from "../validations/bitacora.validations.js";

export async function visualizarBitacoraController(req, res) {
  try {
    const { error, value } = validateBitacoraQuery(req.query);
    if (error) return handleErrorClient(res, 400, "Filtros inválidos", error.details);

    const registros = await visualizarBitacoraService(value);
    handleSuccess(res, 200, "Bitácora obtenida", registros);
  } catch (error) {
    if (error.statusCode) return handleErrorClient(res, error.statusCode, error.message);
    handleErrorServer(res, 500, error.message);
  }
}
