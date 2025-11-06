import express from 'express';
import { getDatabase } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all medicine routes
router.use(authenticateToken);

// GET /api/medicines - Get all medicines
router.get('/', async (req, res) => {
  try {
    const db = await getDatabase();
    const { category, status, search, page = 1, limit = 50 } = req.query;
    
    let query = 'SELECT * FROM medicines WHERE 1=1';
    const params = [];
    
    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }
    
    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (search) {
      query += ' AND (name LIKE ? OR category LIKE ? OR supplier LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY created_at DESC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const medicines = await db.all(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM medicines WHERE 1=1';
    const countParams = [];
    
    if (category && category !== 'all') {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    
    if (status && status !== 'all') {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    if (search) {
      countQuery += ' AND (name LIKE ? OR category LIKE ? OR supplier LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }
    
    const { total } = await db.get(countQuery, countParams);
    
    res.json({
      medicines,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching medicines:', error);
    res.status(500).json({ error: 'Failed to fetch medicines' });
  }
});

// GET /api/medicines/:id - Get medicine by ID
router.get('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    const medicine = await db.get('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    
    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    res.json(medicine);
  } catch (error) {
    console.error('Error fetching medicine:', error);
    res.status(500).json({ error: 'Failed to fetch medicine' });
  }
});

// POST /api/medicines - Create new medicine
router.post('/', async (req, res) => {
  try {
    const {
      name,
      category,
      stock,
      expiry,
      location,
      price,
      supplier,
      batch_number
    } = req.body;
    
    // Validate required fields
    if (!name || !category || stock === undefined || !expiry) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, category, stock, expiry' 
      });
    }
    
    // Determine status based on stock and expiry
    const status = determineMedicineStatus(stock, expiry);
    
    const db = await getDatabase();
    const result = await db.run(`
      INSERT INTO medicines (name, category, stock, expiry, status, location, price, supplier, batch_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, category, stock, expiry, status, location, price, supplier, batch_number]);
    
    const newMedicine = await db.get('SELECT * FROM medicines WHERE id = ?', [result.lastID]);
    
    res.status(201).json(newMedicine);
  } catch (error) {
    console.error('Error creating medicine:', error);
    res.status(500).json({ error: 'Failed to create medicine' });
  }
});

// PUT /api/medicines/:id - Update medicine
router.put('/:id', async (req, res) => {
  try {
    const {
      name,
      category,
      stock,
      expiry,
      location,
      price,
      supplier,
      batch_number
    } = req.body;
    
    const db = await getDatabase();
    
    // Check if medicine exists
    const existingMedicine = await db.get('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    if (!existingMedicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    // Determine status based on stock and expiry
    const status = determineMedicineStatus(stock, expiry);
    
    await db.run(`
      UPDATE medicines 
      SET name = ?, category = ?, stock = ?, expiry = ?, status = ?, 
          location = ?, price = ?, supplier = ?, batch_number = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, category, stock, expiry, status, location, price, supplier, batch_number, req.params.id]);
    
    const updatedMedicine = await db.get('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    
    res.json(updatedMedicine);
  } catch (error) {
    console.error('Error updating medicine:', error);
    res.status(500).json({ error: 'Failed to update medicine' });
  }
});

// DELETE /api/medicines/:id - Delete medicine
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const result = await db.run('DELETE FROM medicines WHERE id = ?', [req.params.id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    res.json({ message: 'Medicine deleted successfully' });
  } catch (error) {
    console.error('Error deleting medicine:', error);
    res.status(500).json({ error: 'Failed to delete medicine' });
  }
});

// GET /api/medicines/stats/overview - Get medicine statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'low' THEN 1 ELSE 0 END) as low_stock,
        SUM(CASE WHEN status = 'expiring' THEN 1 ELSE 0 END) as expiring,
        SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired,
        SUM(CASE WHEN price IS NOT NULL THEN price * stock ELSE 0 END) as total_value
      FROM medicines
    `);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching medicine stats:', error);
    res.status(500).json({ error: 'Failed to fetch medicine statistics' });
  }
});

// PATCH /api/medicines/:id/stock - Update medicine stock
router.patch('/:id/stock', async (req, res) => {
  try {
    const { stock, operation = 'set' } = req.body;
    
    if (stock === undefined) {
      return res.status(400).json({ error: 'Stock value is required' });
    }
    
    const db = await getDatabase();
    
    // Get current medicine
    const medicine = await db.get('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    
    let newStock;
    if (operation === 'add') {
      newStock = medicine.stock + stock;
    } else if (operation === 'subtract') {
      newStock = Math.max(0, medicine.stock - stock);
    } else {
      newStock = stock;
    }
    
    // Determine new status
    const status = determineMedicineStatus(newStock, medicine.expiry);
    
    await db.run(`
      UPDATE medicines 
      SET stock = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [newStock, status, req.params.id]);
    
    const updatedMedicine = await db.get('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
    
    res.json(updatedMedicine);
  } catch (error) {
    console.error('Error updating medicine stock:', error);
    res.status(500).json({ error: 'Failed to update medicine stock' });
  }
});

// Helper function to determine medicine status
function determineMedicineStatus(stock, expiry) {
  const today = new Date();
  const expiryDate = new Date(expiry);
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);
  
  if (expiryDate < today) {
    return 'expired';
  } else if (expiryDate < thirtyDaysFromNow) {
    return 'expiring';
  } else if (stock <= 50) { // Default low stock threshold
    return 'low';
  } else {
    return 'good';
  }
}

export default router;
