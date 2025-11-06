import express from 'express';
import { getDatabase } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all facility routes
router.use(authenticateToken);

// GET /api/facilities - Get all facilities
router.get('/', async (req, res) => {
  try {
    const db = await getDatabase();
    const { type, available, search, page = 1, limit = 50 } = req.query;
    
    let query = 'SELECT * FROM facilities WHERE 1=1';
    const params = [];
    
    if (type && type !== 'all') {
      query += ' AND type = ?';
      params.push(type);
    }
    
    if (available !== undefined) {
      query += ' AND available = ?';
      params.push(available === 'true' ? 1 : 0);
    }
    
    if (search) {
      query += ' AND (name LIKE ? OR address LIKE ? OR services LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY rating DESC, name ASC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const facilities = await db.all(query, params);
    
    // Parse services JSON for each facility
    const facilitiesWithParsedServices = facilities.map(facility => ({
      ...facility,
      services: facility.services ? JSON.parse(facility.services) : []
    }));
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM facilities WHERE 1=1';
    const countParams = [];
    
    if (type && type !== 'all') {
      countQuery += ' AND type = ?';
      countParams.push(type);
    }
    
    if (available !== undefined) {
      countQuery += ' AND available = ?';
      countParams.push(available === 'true' ? 1 : 0);
    }
    
    if (search) {
      countQuery += ' AND (name LIKE ? OR address LIKE ? OR services LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }
    
    const { total } = await db.get(countQuery, countParams);
    
    res.json({
      facilities: facilitiesWithParsedServices,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching facilities:', error);
    res.status(500).json({ error: 'Failed to fetch facilities' });
  }
});

// GET /api/facilities/:id - Get facility by ID
router.get('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    const facility = await db.get('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    
    if (!facility) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    
    // Parse services JSON
    facility.services = facility.services ? JSON.parse(facility.services) : [];
    
    res.json(facility);
  } catch (error) {
    console.error('Error fetching facility:', error);
    res.status(500).json({ error: 'Failed to fetch facility' });
  }
});

// POST /api/facilities - Create new facility
router.post('/', async (req, res) => {
  try {
    const {
      name,
      type,
      address,
      phone,
      hours,
      rating = 0,
      distance,
      latitude,
      longitude,
      available = true,
      services = [],
      website
    } = req.body;
    
    // Validate required fields
    if (!name || !type || !address || !phone || !hours || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, type, address, phone, hours, latitude, longitude' 
      });
    }
    
    const db = await getDatabase();
    const result = await db.run(`
      INSERT INTO facilities (name, type, address, phone, hours, rating, distance, latitude, longitude, available, services, website)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, type, address, phone, hours, rating, distance, latitude, longitude, available ? 1 : 0, JSON.stringify(services), website]);
    
    const newFacility = await db.get('SELECT * FROM facilities WHERE id = ?', [result.lastID]);
    newFacility.services = services;
    
    res.status(201).json(newFacility);
  } catch (error) {
    console.error('Error creating facility:', error);
    res.status(500).json({ error: 'Failed to create facility' });
  }
});

// PUT /api/facilities/:id - Update facility
router.put('/:id', async (req, res) => {
  try {
    const {
      name,
      type,
      address,
      phone,
      hours,
      rating,
      distance,
      latitude,
      longitude,
      available,
      services = [],
      website
    } = req.body;
    
    const db = await getDatabase();
    
    // Check if facility exists
    const existingFacility = await db.get('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    if (!existingFacility) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    
    await db.run(`
      UPDATE facilities 
      SET name = ?, type = ?, address = ?, phone = ?, hours = ?, rating = ?, 
          distance = ?, latitude = ?, longitude = ?, available = ?, 
          services = ?, website = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, type, address, phone, hours, rating, distance, latitude, longitude, available ? 1 : 0, JSON.stringify(services), website, req.params.id]);
    
    const updatedFacility = await db.get('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    updatedFacility.services = services;
    
    res.json(updatedFacility);
  } catch (error) {
    console.error('Error updating facility:', error);
    res.status(500).json({ error: 'Failed to update facility' });
  }
});

// DELETE /api/facilities/:id - Delete facility
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const result = await db.run('DELETE FROM facilities WHERE id = ?', [req.params.id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    
    res.json({ message: 'Facility deleted successfully' });
  } catch (error) {
    console.error('Error deleting facility:', error);
    res.status(500).json({ error: 'Failed to delete facility' });
  }
});

// GET /api/facilities/nearby - Get facilities near a location
router.get('/nearby', async (req, res) => {
  try {
    const { latitude, longitude, radius = 10, type } = req.query;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ 
        error: 'Latitude and longitude are required' 
      });
    }
    
    const db = await getDatabase();
    
    // Simple distance calculation (for more accuracy, use Haversine formula)
    let query = `
      SELECT *, 
        (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
         cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
         sin(radians(latitude)))) AS distance
      FROM facilities 
      WHERE available = 1
    `;
    const params = [parseFloat(latitude), parseFloat(longitude), parseFloat(latitude)];
    
    if (type && type !== 'all') {
      query += ' AND type = ?';
      params.push(type);
    }
    
    query += ' HAVING distance <= ? ORDER BY distance ASC';
    params.push(parseFloat(radius));
    
    const facilities = await db.all(query, params);
    
    // Parse services JSON for each facility
    const facilitiesWithParsedServices = facilities.map(facility => ({
      ...facility,
      services: facility.services ? JSON.parse(facility.services) : []
    }));
    
    res.json(facilitiesWithParsedServices);
  } catch (error) {
    console.error('Error fetching nearby facilities:', error);
    res.status(500).json({ error: 'Failed to fetch nearby facilities' });
  }
});

// GET /api/facilities/stats/overview - Get facility statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN type = 'hospital' THEN 1 ELSE 0 END) as hospitals,
        SUM(CASE WHEN type = 'pharmacy' THEN 1 ELSE 0 END) as pharmacies,
        SUM(CASE WHEN type = 'clinic' THEN 1 ELSE 0 END) as clinics,
        SUM(CASE WHEN available = 1 THEN 1 ELSE 0 END) as available,
        AVG(rating) as average_rating
      FROM facilities
    `);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching facility stats:', error);
    res.status(500).json({ error: 'Failed to fetch facility statistics' });
  }
});

// PATCH /api/facilities/:id/availability - Update facility availability
router.patch('/:id/availability', async (req, res) => {
  try {
    const { available } = req.body;
    
    if (typeof available !== 'boolean') {
      return res.status(400).json({ error: 'Available must be a boolean value' });
    }
    
    const db = await getDatabase();
    
    const result = await db.run(`
      UPDATE facilities 
      SET available = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [available ? 1 : 0, req.params.id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    
    const updatedFacility = await db.get('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    updatedFacility.services = updatedFacility.services ? JSON.parse(updatedFacility.services) : [];
    
    res.json(updatedFacility);
  } catch (error) {
    console.error('Error updating facility availability:', error);
    res.status(500).json({ error: 'Failed to update facility availability' });
  }
});

export default router;
