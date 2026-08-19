"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
exports.query = query;
exports.getClient = getClient;
const pg_1 = require("pg");
const env_1 = require("./env");
exports.pool = new pg_1.Pool({
    connectionString: env_1.ENV.DATABASE_URL,
    ssl: env_1.ENV.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});
exports.pool.on('error', (err) => {
    console.error('Unexpected database pool error:', err);
});
async function query(text, params) {
    const start = Date.now();
    const res = await exports.pool.query(text, params);
    const duration = Date.now() - start;
    if (env_1.ENV.NODE_ENV === 'development' && duration > 200) {
        console.log(`[DB Slow Query] ${text} (${duration}ms)`);
    }
    return res;
}
async function getClient() {
    const client = await exports.pool.connect();
    return client;
}
