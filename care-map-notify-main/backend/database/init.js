import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

export async function getDatabase() {
  if (!db) {
    const dbPath = process.env.DB_PATH || './data/caremap.db';
    const dbDir = path.dirname(dbPath);
    
    // Ensure data directory exists
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
    
    // Enable foreign keys
    await db.exec('PRAGMA foreign_keys = ON');
  }
  return db;
}

export async function initializeDatabase() {
  const database = await getDatabase();
  
  // Create tables
  await database.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'staff',
      preferences TEXT NOT NULL DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Medicines table
    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      expiry DATE NOT NULL,
      status TEXT NOT NULL DEFAULT 'good',
      location TEXT,
      price REAL,
      supplier TEXT,
      batch_number TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Healthcare facilities table
    CREATE TABLE IF NOT EXISTS facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      hours TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 0,
      distance TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      available BOOLEAN NOT NULL DEFAULT 1,
      services TEXT,
      website TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Alerts table
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      read BOOLEAN NOT NULL DEFAULT 0,
      medicine_id INTEGER,
      facility_id INTEGER,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE SET NULL,
      FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE SET NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Create indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_medicines_category ON medicines(category);
    CREATE INDEX IF NOT EXISTS idx_medicines_status ON medicines(status);
    CREATE INDEX IF NOT EXISTS idx_medicines_expiry ON medicines(expiry);
    CREATE INDEX IF NOT EXISTS idx_facilities_type ON facilities(type);
    CREATE INDEX IF NOT EXISTS idx_facilities_available ON facilities(available);
    CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
    CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts(read);
    CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at);
  `);

  // Insert default data if tables are empty
  await insertDefaultData(database);
}

async function insertDefaultData(database) {
  // Check if we already have data
  const userCount = await database.get('SELECT COUNT(*) as count FROM users');
  const medicineCount = await database.get('SELECT COUNT(*) as count FROM medicines');
  const facilityCount = await database.get('SELECT COUNT(*) as count FROM facilities');

  // Insert default user if no users exist
  if (userCount.count === 0) {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await database.run(`
      INSERT INTO users (name, email, password_hash, role, preferences)
      VALUES (?, ?, ?, ?, ?)
    `, [
      'Dr. Sarah Johnson',
      'admin@caremap.com',
      hashedPassword,
      'admin',
      JSON.stringify({
        emailNotifications: true,
        telegramNotifications: false,
        pushNotifications: true,
        lowStockThreshold: 50,
        criticalStockThreshold: 20,
        expiryAlertDays: 30,
        predictiveForecasting: true
      })
    ]);
  }

  // Insert default medicines if none exist
  if (medicineCount.count === 0) {
    const defaultMedicines = [
      ['Paracetamol 500mg', 'Pain Relief', 450, '2025-08-15', 'good', 'Shelf A-12', 2.50, 'MedSupply Co.', 'PA2024001'],
      ['Amoxicillin 250mg', 'Antibiotic', 180, '2025-06-20', 'good', 'Shelf B-05', 5.75, 'PharmaCorp', 'AM2024002'],
      ['Ibuprofen 400mg', 'Pain Relief', 15, '2025-11-30', 'low', 'Shelf A-15', 3.25, 'MedSupply Co.', 'IB2024003'],
      ['Aspirin 75mg', 'Cardiovascular', 320, '2025-03-10', 'expiring', 'Shelf C-08', 1.80, 'CardioMed', 'AS2024004'],
      ['Metformin 500mg', 'Diabetes', 95, '2025-09-25', 'good', 'Shelf D-03', 4.20, 'DiabCare', 'ME2024005']
    ];

    for (const medicine of defaultMedicines) {
      await database.run(`
        INSERT INTO medicines (name, category, stock, expiry, status, location, price, supplier, batch_number)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, medicine);
    }
  }

  // Insert default facilities if none exist
  if (facilityCount.count === 0) {
    const defaultFacilities = [
      ['Apollo Hospitals, Greams Road', 'hospital', '21, Greams Lane, Off Greams Road, Thousand Lights, Chennai - 600006', '+91 44 2829 3333', '24/7', 4.7, '2.1 km', 13.0627, 80.2507, 1, '["Emergency", "Cardiology", "Neurology", "Oncology", "Transplant"]', 'https://www.apollohospitals.com'],
      ['Fortis Malar Hospital', 'hospital', '52, 1st Main Rd, Gandhi Nagar, Adyar, Chennai - 600020', '+91 44 4289 2222', '24/7', 4.5, '1.8 km', 13.0027, 80.2207, 1, '["Emergency", "Cardiology", "Orthopedics", "Pediatrics", "Maternity"]', 'https://www.fortishealthcare.com'],
      ['MedPlus Pharmacy - T. Nagar', 'pharmacy', '123, Pondy Bazaar, T. Nagar, Chennai - 600017', '+91 44 2434 5678', '8:00 AM - 10:00 PM', 4.3, '0.5 km', 13.0427, 80.2407, 1, '["Prescription", "OTC", "Ayurvedic", "Health Checkup"]', 'https://www.medplusmart.com'],
      ['Apollo Pharmacy - Anna Nagar', 'pharmacy', '45, 2nd Avenue, Anna Nagar, Chennai - 600040', '+91 44 2626 1234', '7:00 AM - 11:00 PM', 4.6, '1.2 km', 13.0827, 80.2207, 1, '["Prescription", "OTC", "Vaccinations", "Health Screening"]', 'https://www.apollopharmacy.in'],
      ['Government General Hospital', 'hospital', 'Park Town, Chennai - 600003', '+91 44 2530 5000', '24/7', 4.2, '1.5 km', 13.0927, 80.2807, 1, '["Emergency", "Trauma", "General Medicine", "Surgery"]', 'https://www.ghchennai.tn.gov.in']
    ];

    for (const facility of defaultFacilities) {
      await database.run(`
        INSERT INTO facilities (name, type, address, phone, hours, rating, distance, latitude, longitude, available, services, website)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, facility);
    }
  }
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}
