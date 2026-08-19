import { Request, Response } from 'express';
import { SearchRepository } from '../repositories/search.repository';
import { sendSuccess, sendError } from '../utils/response';

export class SearchController {
  static async globalSearch(req: Request, res: Response) {
    try {
      const { query: q } = req.query;
      const results = await SearchRepository.globalSearch(q as string);
      return sendSuccess(res, results, 'Search results');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
