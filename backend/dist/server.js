"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const db_1 = require("./config/db");
const PORT = env_1.ENV.PORT || 5000;
async function startServer() {
    try {
        // Verify DB connectivity
        const client = await db_1.pool.connect();
        console.log('✅ Connected to PostgreSQL database successfully!');
        client.release();
        app_1.default.listen(PORT, () => {
            console.log(`🚀 HMS Backend API running on port ${PORT} [${env_1.ENV.NODE_ENV}]`);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
