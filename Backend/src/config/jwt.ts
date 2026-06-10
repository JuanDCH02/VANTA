import jwt, { type SignOptions } from 'jsonwebtoken';
import type { UserRole } from '../models/user.models.js';

// Lo que viaja firmado dentro del token y queda disponible en req.user
export interface JwtPayload {
  id: string;
  role: UserRole;
}

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no está definida en las variables de entorno');
  }
  return secret;
};

export const signToken = (payload: JwtPayload): string => {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, getSecret(), options);
};

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, getSecret()) as JwtPayload;
