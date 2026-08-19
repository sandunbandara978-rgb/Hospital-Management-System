"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMigrations = runMigrations;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const db_1 = require("../config/db");
async function runMigrations() {
    console.log('🔄 Running database migrations...');
    const client = await db_1.pool.connect();
    try {
        const schemaPath = path_1.default.join(__dirname, 'schema.sql');
        const sql = fs_1.default.readFileSync(schemaPath, 'utf8');
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('COMMIT');
        console.log('✅ Database migrations executed successfully!');
    }
    catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Migration error:', error);
        throw error;
    }
    finally {
        client.release();
    }
}
if (require.main === module) {
    runMigrations()
        .then(() => {
        console.log('🚀 Migration script finished.');
        process.exit(0);
    })
        .catch((err) => {
        console.error('💥 Migration script failed:', err);
        process.exit(1);
    });
}
