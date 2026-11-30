import { visualizarTiposObjetoService } from "../services/tipoObjeto.service.js";
import {
  handleSuccess,
  handleErrorClient,
  handleErrorServer,
} from "../handlers/responseHandlers.js";

export async function visualizarTiposObjetoController(req, res) {
  try {
    const tiposObjeto = await visualizarTiposObjetoService();

    handleSuccess(
      res,
      200,
      "Tipos de objeto obtenidos",
      tiposObjeto
    );
  } catch (error) {
    if (error.statusCode) return handleErrorClient(res, error.statusCode, error.message);
    handleErrorServer(res, 500, error.message);
  }
}