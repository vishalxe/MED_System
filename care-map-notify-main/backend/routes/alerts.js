import express from 'express';
import { getDatabase } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all alert routes
router.use(authenticateToken);

// GET /api/alerts - Get all alerts for the current user
router.get('/', async (req, res) => {
  try {
    const db = await getDatabase();
    const { read, type, page = 1, limit = 50 } = req.query;
    const userId = req.user.id;
    
    let query = `
      SELECT a.*, 
             m.name as medicine_name,
             f.name as facility_name
      FROM alerts a
      LEFT JOIN medicines m ON a.medicine_id = m.id
      LEFT JOIN facilities f ON a.facility_id = f.id
      WHERE a.user_id = ?
    `;
    const params = [userId];
    
    if (read !== undefined) {
      query += ' AND a.read = ?';
      params.push(read === 'true' ? 1 : 0);
    }
    
    if (type && type !== 'all') {
      query += ' AND a.type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY a.created_at DESC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const alerts = await db.all(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM alerts WHERE user_id = ?';
    const countParams = [userId];
    
    if (read !== undefined) {
      countQuery += ' AND read = ?';
      countParams.push(read === 'true' ? 1 : 0);
    }
    
    if (type && type !== 'all') {
      countQuery += ' AND type = ?';
      countParams.push(type);
    }
    
    const { total } = await db.get(countQuery, countParams);
    
    res.json({
      alerts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// GET /api/alerts/:id - Get alert by ID
router.get('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const alert = await db.get(`
      SELECT a.*, 
             m.name as medicine_name,
             f.name as facility_name
      FROM alerts a
      LEFT JOIN medicines m ON a.medicine_id = m.id
      LEFT JOIN facilities f ON a.facility_id = f.id
      WHERE a.id = ? AND a.user_id = ?
    `, [req.params.id, userId]);
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    
    res.json(alert);
  } catch (error) {
    console.error('Error fetching alert:', error);
    res.status(500).json({ error: 'Failed to fetch alert' });
  }
});

// POST /api/alerts - Create new alert
router.post('/', async (req, res) => {
  try {
    const {
      title,
      message,
      type,
      medicine_id,
      facility_id
    } = req.body;
    
    // Validate required fields
    if (!title || !message || !type) {
      return res.status(400).json({ 
        error: 'Missing required fields: title, message, type' 
      });
    }
    
    // Validate type
    const validTypes = ['warning', 'danger', 'success', 'info'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        error: 'Invalid alert type. Must be one of: ' + validTypes.join(', ') 
      });
    }
    
    const db = await getDatabase();
    const userId = req.user.id;
    
    const result = await db.run(`
      INSERT INTO alerts (title, message, type, medicine_id, facility_id, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [title, message, type, medicine_id || null, facility_id || null, userId]);
    
    const newAlert = await db.get(`
      SELECT a.*, 
             m.name as medicine_name,
             f.name as facility_name
      FROM alerts a
      LEFT JOIN medicines m ON a.medicine_id = m.id
      LEFT JOIN facilities f ON a.facility_id = f.id
      WHERE a.id = ?
    `, [result.lastID]);
    
    res.status(201).json(newAlert);
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// PATCH /api/alerts/:id/read - Mark alert as read
router.patch('/:id/read', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const result = await db.run(`
      UPDATE alerts 
      SET read = 1
      WHERE id = ? AND user_id = ?
    `, [req.params.id, userId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    
    const updatedAlert = await db.get(`
      SELECT a.*, 
             m.name as medicine_name,
             f.name as facility_name
      FROM alerts a
      LEFT JOIN medicines m ON a.medicine_id = m.id
      LEFT JOIN facilities f ON a.facility_id = f.id
      WHERE a.id = ?
    `, [req.params.id]);
    
    res.json(updatedAlert);
  } catch (error) {
    console.error('Error marking alert as read:', error);
    res.status(500).json({ error: 'Failed to mark alert as read' });
  }
});

// PATCH /api/alerts/read-all - Mark all alerts as read
router.patch('/read-all', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const result = await db.run(`
      UPDATE alerts 
      SET read = 1
      WHERE user_id = ? AND read = 0
    `, [userId]);
    
    res.json({ 
      message: `${result.changes} alerts marked as read`,
      updated_count: result.changes
    });
  } catch (error) {
    console.error('Error marking all alerts as read:', error);
    res.status(500).json({ error: 'Failed to mark all alerts as read' });
  }
});

// DELETE /api/alerts/:id - Delete alert
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const result = await db.run(`
      DELETE FROM alerts 
      WHERE id = ? AND user_id = ?
    `, [req.params.id, userId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    
    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    console.error('Error deleting alert:', error);
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

// GET /api/alerts/stats/overview - Get alert statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN read = 0 THEN 1 ELSE 0 END) as unread,
        SUM(CASE WHEN type = 'warning' THEN 1 ELSE 0 END) as warnings,
        SUM(CASE WHEN type = 'danger' THEN 1 ELSE 0 END) as dangers,
        SUM(CASE WHEN type = 'success' THEN 1 ELSE 0 END) as successes,
        SUM(CASE WHEN type = 'info' THEN 1 ELSE 0 END) as infos
      FROM alerts
      WHERE user_id = ?
    `, [userId]);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching alert stats:', error);
    res.status(500).json({ error: 'Failed to fetch alert statistics' });
  }
});

// POST /api/alerts/generate-medicine-alerts - Generate medicine-related alerts
router.post('/generate-medicine-alerts', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    // Get user preferences for alert thresholds
    const user = await db.get('SELECT preferences FROM users WHERE id = ?', [userId]);
    const preferences = user ? JSON.parse(user.preferences) : {
      lowStockThreshold: 50,
      criticalStockThreshold: 20,
      expiryAlertDays: 30
    };
    
    const alerts = [];
    
    // Check for low stock medicines
    const lowStockMedicines = await db.all(`
      SELECT * FROM medicines 
      WHERE stock <= ? AND stock > ?
    `, [preferences.lowStockThreshold, preferences.criticalStockThreshold]);
    
    for (const medicine of lowStockMedicines) {
      const existingAlert = await db.get(`
        SELECT id FROM alerts 
        WHERE medicine_id = ? AND user_id = ? AND type = 'warning' AND read = 0
      `, [medicine.id, userId]);
      
      if (!existingAlert) {
        const result = await db.run(`
          INSERT INTO alerts (title, message, type, medicine_id, user_id)
          VALUES (?, ?, ?, ?, ?)
        `, [
          'Low Stock Alert',
          `${medicine.name} is running low. Current stock: ${medicine.stock} units`,
          'warning',
          medicine.id,
          userId
        ]);
        alerts.push(result.lastID);
      }
    }
    
    // Check for critical stock medicines
    const criticalStockMedicines = await db.all(`
      SELECT * FROM medicines 
      WHERE stock <= ?
    `, [preferences.criticalStockThreshold]);
    
    for (const medicine of criticalStockMedicines) {
      const existingAlert = await db.get(`
        SELECT id FROM alerts 
        WHERE medicine_id = ? AND user_id = ? AND type = 'danger' AND read = 0
      `, [medicine.id, userId]);
      
      if (!existingAlert) {
        const result = await db.run(`
          INSERT INTO alerts (title, message, type, medicine_id, user_id)
          VALUES (?, ?, ?, ?, ?)
        `, [
          'Critical Stock Alert',
          `${medicine.name} is critically low! Current stock: ${medicine.stock} units`,
          'danger',
          medicine.id,
          userId
        ]);
        alerts.push(result.lastID);
      }
    }
    
    // Check for expiring medicines
    const expiringDate = new Date();
    expiringDate.setDate(expiringDate.getDate() + preferences.expiryAlertDays);
    
    const expiringMedicines = await db.all(`
      SELECT * FROM medicines 
      WHERE expiry <= ? AND expiry > date('now')
    `, [expiringDate.toISOString().split('T')[0]]);
    
    for (const medicine of expiringMedicines) {
      const existingAlert = await db.get(`
        SELECT id FROM alerts 
        WHERE medicine_id = ? AND user_id = ? AND type = 'warning' AND read = 0
      `, [medicine.id, userId]);
      
      if (!existingAlert) {
        const result = await db.run(`
          INSERT INTO alerts (title, message, type, medicine_id, user_id)
          VALUES (?, ?, ?, ?, ?)
        `, [
          'Expiry Alert',
          `${medicine.name} expires on ${medicine.expiry}. Consider using or disposing soon.`,
          'warning',
          medicine.id,
          userId
        ]);
        alerts.push(result.lastID);
      }
    }
    
    res.json({ 
      message: `Generated ${alerts.length} new alerts`,
      generated_alerts: alerts.length
    });
  } catch (error) {
    console.error('Error generating medicine alerts:', error);
    res.status(500).json({ error: 'Failed to generate medicine alerts' });
  }
});

export default router;
