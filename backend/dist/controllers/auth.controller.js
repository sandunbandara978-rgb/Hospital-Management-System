"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const auth_repository_1 = require("../repositories/auth.repository");
const jwt_1 = require("../utils/jwt");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class AuthController {
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return (0, response_1.sendError)(res, 'Email and password are required', 400);
            }
            const user = await auth_repository_1.AuthRepository.findUserByEmail(email);
            if (!user || !user.is_active) {
                return (0, response_1.sendError)(res, 'Invalid credentials or inactive account', 401);
            }
            const isMatch = await bcryptjs_1.default.compare(password, user.password_hash);
            if (!isMatch) {
                return (0, response_1.sendError)(res, 'Invalid credentials', 401);
            }
            await auth_repository_1.AuthRepository.updateLastLogin(user.id);
            const payload = {
                userId: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role_name,
                roleId: user.role_id,
            };
            const accessToken = (0, jwt_1.generateAccessToken)(payload);
            const refreshToken = (0, jwt_1.generateRefreshToken)(payload);
            await (0, audit_middleware_1.logAudit)(req, 'USER_LOGIN', 'AUTH', user.id, `User ${user.email} logged in successfully`);
            return (0, response_1.sendSuccess)(res, {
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
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return (0, response_1.sendError)(res, 'Refresh token required', 400);
            }
            const payload = (0, jwt_1.verifyRefreshToken)(refreshToken);
            const user = await auth_repository_1.AuthRepository.findUserById(payload.userId);
            if (!user || !user.is_active) {
                return (0, response_1.sendError)(res, 'User no longer active', 401);
            }
            const newPayload = {
                userId: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role,
                roleId: user.role_id,
            };
            const newAccessToken = (0, jwt_1.generateAccessToken)(newPayload);
            const newRefreshToken = (0, jwt_1.generateRefreshToken)(newPayload);
            return (0, response_1.sendSuccess)(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed');
        }
        catch (error) {
            return (0, response_1.sendError)(res, 'Invalid refresh token', 401);
        }
    }
    static async getMe(req, res) {
        try {
            if (!req.user)
                return (0, response_1.sendError)(res, 'Unauthenticated', 401);
            const user = await auth_repository_1.AuthRepository.findUserById(req.user.userId);
            return (0, response_1.sendSuccess)(res, user, 'Profile retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.AuthController = AuthController;
