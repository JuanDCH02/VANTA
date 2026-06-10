import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from '../config/jwt.js';
import type { UserRole } from '../models/user.models.js';

// Agrega req.user al tipo Request para que esté tipado en toda la app
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// protect: exige un Bearer token válido y deja el payload en req.user.
export const protect = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no provisto' });
  }

  try {
    req.user = verifyToken(header.slice(7));
    return next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

// authorize(...roles): restringe el acceso a los roles indicados.
// Se usa después de protect, que es quien rellena req.user.
export const authorize =
  (...roles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Acceso denegado' });
    }
    return next();
  };

// Atajo para las rutas exclusivas del panel admin
export const requireAdmin = authorize('admin');
