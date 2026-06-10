import type { Response } from 'express';
import mongoose from 'mongoose';

// Traduce errores de Mongoose a respuestas HTTP coherentes, reutilizable por
// todos los controllers.
export const handleError = (res: Response, error: unknown) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para ${error.path}` });
  }
  // Clave duplicada (índices unique)
  if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
    const key = Object.keys((error as { keyValue?: object }).keyValue ?? {})[0] ?? 'campo';
    return res.status(409).json({ message: `Ya existe un registro con ese ${key}` });
  }
  const message = error instanceof Error ? error.message : String(error);
  return res.status(500).json({ message: 'Error del servidor', error: message });
};
