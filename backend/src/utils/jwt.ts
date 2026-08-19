import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { UserPayload } from '../types';

export function generateAccessToken(payload: UserPayload): string {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: ENV.JWT_EXPIRES_IN as any });
}

export function generateRefreshToken(payload: UserPayload): string {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, { expiresIn: ENV.JWT_REFRESH_EXPIRES_IN as any });
}

export function verifyAccessToken(token: string): UserPayload {
  return jwt.verify(token, ENV.JWT_SECRET) as UserPayload;
}

export function verifyRefreshToken(token: string): UserPayload {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET) as UserPayload;
}
