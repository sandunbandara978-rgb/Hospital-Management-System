import app from './app';
import { ENV } from './config/env';
import { pool } from './config/db';

const PORT = ENV.PORT || 5000;

async function startServer() {
  try {
    // Verify DB connectivity
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL database successfully!');
    client.release();

    app.listen(PORT, () => {
      console.log(`🚀 HMS Backend API running on port ${PORT} [${ENV.NODE_ENV}]`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
