"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
function sendSuccess(res, data, message = 'Success', statusCode = 200, meta) {
    const payload = {
        success: true,
        message,
        data,
        meta,
    };
    return res.status(statusCode).json(payload);
}
function sendError(res, message = 'An error occurred', statusCode = 500, errorDetails) {
    const payload = {
        success: false,
        message,
        error: errorDetails ? (typeof errorDetails === 'string' ? errorDetails : JSON.stringify(errorDetails)) : undefined,
    };
    return res.status(statusCode).json(payload);
}
