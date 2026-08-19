import { Request, Response } from 'express';
import { ReportRepository } from '../repositories/report.repository';
import { sendSuccess, sendError } from '../utils/response';

export class ReportController {
  static async getDashboardMetrics(req: Request, res: Response) {
    try {
      const metrics = await ReportRepository.getDashboardMetrics();
      return sendSuccess(res, metrics, 'Command center metrics retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getRevenueChart(req: Request, res: Response) {
    try {
      const data = await ReportRepository.getRevenueChartData();
      return sendSuccess(res, data, 'Revenue chart data retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getPatientRegistrationChart(req: Request, res: Response) {
    try {
      const data = await ReportRepository.getPatientRegistrationChartData();
      return sendSuccess(res, data, 'Patient registration trend retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getDepartmentPerformance(req: Request, res: Response) {
    try {
      const data = await ReportRepository.getDepartmentPerformanceData();
      return sendSuccess(res, data, 'Department performance data retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
