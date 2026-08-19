"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const report_repository_1 = require("../repositories/report.repository");
const response_1 = require("../utils/response");
class ReportController {
    static async getDashboardMetrics(req, res) {
        try {
            const metrics = await report_repository_1.ReportRepository.getDashboardMetrics();
            return (0, response_1.sendSuccess)(res, metrics, 'Command center metrics retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getRevenueChart(req, res) {
        try {
            const data = await report_repository_1.ReportRepository.getRevenueChartData();
            return (0, response_1.sendSuccess)(res, data, 'Revenue chart data retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getPatientRegistrationChart(req, res) {
        try {
            const data = await report_repository_1.ReportRepository.getPatientRegistrationChartData();
            return (0, response_1.sendSuccess)(res, data, 'Patient registration trend retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getDepartmentPerformance(req, res) {
        try {
            const data = await report_repository_1.ReportRepository.getDepartmentPerformanceData();
            return (0, response_1.sendSuccess)(res, data, 'Department performance data retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.ReportController = ReportController;
