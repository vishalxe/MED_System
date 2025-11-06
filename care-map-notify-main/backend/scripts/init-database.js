import { initializeDatabase, closeDatabase } from '../database/init.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function initDatabase() {
  try {
    console.log('🔄 Initializing database...');
    await initializeDatabase();
    console.log('✅ Database initialized successfully!');
    console.log('📊 Default data has been inserted.');
    console.log('👤 Default admin user: admin@caremap.com / admin123');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

initDatabase();
