"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const response_1 = require("../utils/response");
const zod_1 = require("zod");
function errorHandler(err, req, res, next) {
    console.error('Unhandled Server Error:', err);
    if (err instanceof zod_1.ZodError) {
        return (0, response_1.sendError)(res, 'Validation error', 400, err.errors);
    }
    const statusCode = err.statusCode || err.status || 500;
    const message = err.message || 'Internal Server Error';
    return (0, response_1.sendError)(res, message, statusCode);
}
