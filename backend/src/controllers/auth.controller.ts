import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRepository } from '../repositories/auth.repository';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return sendError(res, 'Email and password are required', 400);
      }

      const user = await AuthRepository.findUserByEmail(email);
      if (!user || !user.is_active) {
        return sendError(res, 'Invalid credentials or inactive account', 401);
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return sendError(res, 'Invalid credentials', 401);
      }

      await AuthRepository.updateLastLogin(user.id);

      const payload = {
        userId: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role_name,
        roleId: user.role_id,
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      await logAudit(req, 'USER_LOGIN', 'AUTH', user.id, `User ${user.email} logged in successfully`);

      return sendSuccess(res, {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          phone: user.phone,
          role: user.role_name,
        },
        accessToken,
        refreshToken,
      }, 'Login successful');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return sendError(res, 'Refresh token required', 400);
      }

      const payload = verifyRefreshToken(refreshToken);
      const user = await AuthRepository.findUserById(payload.userId);
      if (!user || !user.is_active) {
        return sendError(res, 'User no longer active', 401);
      }

      const newPayload = {
        userId: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        roleId: user.role_id,
      };

      const newAccessToken = generateAccessToken(newPayload);
      const newRefreshToken = generateRefreshToken(newPayload);

      return sendSuccess(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed');
    } catch (error) {
      return sendError(res, 'Invalid refresh token', 401);
    }
  }

  static async getMe(req: Request, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Unauthenticated', 401);
      const user = await AuthRepository.findUserById(req.user.userId);
      return sendSuccess(res, user, 'Profile retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
