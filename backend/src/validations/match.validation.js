export const validarIdNumerico = (req, res, next) => {
  const { id } = req.params;
  const idNumerico = Number(id);

  if (!id || isNaN(idNumerico) || !Number.isInteger(idNumerico)) {
    return res.status(400).json({
      success: false,
      message: "Error de validación: el id debe ser un número entero válido."
    });
  }

  if (idNumerico <= 0) {
    return res.status(400).json({
      success: false,
      message: "Error de validación: el id debe ser mayor a cero."
    });
  }

  next();
};