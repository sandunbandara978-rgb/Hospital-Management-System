import { Request, Response } from 'express';
import { NotificationRepository } from '../repositories/notification.repository';
import { sendSuccess, sendError } from '../utils/response';

export class NotificationController {
  static async getMyNotifications(req: Request, res: Response) {
    try {
      const userId = req.user?.userId!;
      const notifications = await NotificationRepository.getByUserId(userId);
      return sendSuccess(res, notifications, 'Notifications retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async markRead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await NotificationRepository.markAsRead(id);
      return sendSuccess(res, null, 'Notification marked as read');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
