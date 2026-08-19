"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchController = void 0;
const search_repository_1 = require("../repositories/search.repository");
const response_1 = require("../utils/response");
class SearchController {
    static async globalSearch(req, res) {
        try {
            const { query: q } = req.query;
            const results = await search_repository_1.SearchRepository.globalSearch(q);
            return (0, response_1.sendSuccess)(res, results, 'Search results');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.SearchController = SearchController;
