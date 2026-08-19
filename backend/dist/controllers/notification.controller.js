"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const notification_repository_1 = require("../repositories/notification.repository");
const response_1 = require("../utils/response");
class NotificationController {
    static async getMyNotifications(req, res) {
        try {
            const userId = req.user?.userId;
            const notifications = await notification_repository_1.NotificationRepository.getByUserId(userId);
            return (0, response_1.sendSuccess)(res, notifications, 'Notifications retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async markRead(req, res) {
        try {
            const { id } = req.params;
            await notification_repository_1.NotificationRepository.markAsRead(id);
            return (0, response_1.sendSuccess)(res, null, 'Notification marked as read');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.NotificationController = NotificationController;
