"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = authorize;
const response_1 = require("../utils/response");
function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return (0, response_1.sendError)(res, 'Unauthenticated user', 401);
        }
        if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
            return (0, response_1.sendError)(res, `Access denied. Required role: [${allowedRoles.join(', ')}]. Your role: ${req.user.role}`, 403);
        }
        next();
    };
}
