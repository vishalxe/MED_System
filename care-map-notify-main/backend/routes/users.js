import express from 'express';
import { getDatabase } from '../database/init.js';
import { authenticateToken } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Apply authentication to all user routes
router.use(authenticateToken);

// GET /api/users/profile - Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const db = await getDatabase();
    const userId = req.user.id;
    
    const user = await db.get(`
      SELECT id, name, email, role, preferences, created_at, updated_at
      FROM users 
      WHERE id = ?
    `, [userId]);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Parse preferences JSON
    user.preferences = JSON.parse(user.preferences);
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// PUT /api/users/profile - Update current user profile
router.put('/profile', async (req, res) => {
  try {
    const { name, email } = req.body;
    const db = await getDatabase();
    const userId = req.user.id;
    
    // Check if email is already taken by another user
    if (email) {
      const existingUser = await db.get(`
        SELECT id FROM users WHERE email = ? AND id != ?
      `, [email, userId]);
      
      if (existingUser) {
        return res.status(400).json({ error: 'Email is already taken' });
      }
    }
    
    const result = await db.run(`
      UPDATE users 
      SET name = COALESCE(?, name), 
          email = COALESCE(?, email),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, email, userId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updatedUser = await db.get(`
      SELECT id, name, email, role, preferences, created_at, updated_at
      FROM users 
      WHERE id = ?
    `, [userId]);
    
    updatedUser.preferences = JSON.parse(updatedUser.preferences);
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// PUT /api/users/preferences - Update user preferences
router.put('/preferences', async (req, res) => {
  try {
    const preferences = req.body;
    const db = await getDatabase();
    const userId = req.user.id;
    
    // Get current user preferences
    const user = await db.get('SELECT preferences FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const currentPreferences = JSON.parse(user.preferences);
    const updatedPreferences = { ...currentPreferences, ...preferences };
    
    await db.run(`
      UPDATE users 
      SET preferences = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [JSON.stringify(updatedPreferences), userId]);
    
    res.json(updatedPreferences);
  } catch (error) {
    console.error('Error updating user preferences:', error);
    res.status(500).json({ error: 'Failed to update user preferences' });
  }
});

// PUT /api/users/password - Change user password
router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        error: 'Current password and new password are required' 
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        error: 'New password must be at least 6 characters long' 
      });
    }
    
    const db = await getDatabase();
    const userId = req.user.id;
    
    // Get current user with password hash
    const user = await db.get('SELECT password_hash FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await db.run(`
      UPDATE users 
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [hashedNewPassword, userId]);
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error updating password:', error);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// GET /api/users - Get all users (admin only)
router.get('/', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    const db = await getDatabase();
    const { page = 1, limit = 50, role } = req.query;
    
    let query = 'SELECT id, name, email, role, created_at, updated_at FROM users WHERE 1=1';
    const params = [];
    
    if (role && role !== 'all') {
      query += ' AND role = ?';
      params.push(role);
    }
    
    query += ' ORDER BY created_at DESC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const users = await db.all(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];
    
    if (role && role !== 'all') {
      countQuery += ' AND role = ?';
      countParams.push(role);
    }
    
    const { total } = await db.get(countQuery, countParams);
    
    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /api/users - Create new user (admin only)
router.post('/', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    const { name, email, password, role = 'staff' } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, email, password' 
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }
    
    const validRoles = ['admin', 'manager', 'staff'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ 
        error: 'Invalid role. Must be one of: ' + validRoles.join(', ') 
      });
    }
    
    const db = await getDatabase();
    
    // Check if email already exists
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already taken' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Default preferences
    const defaultPreferences = {
      emailNotifications: true,
      telegramNotifications: false,
      pushNotifications: true,
      lowStockThreshold: 50,
      criticalStockThreshold: 20,
      expiryAlertDays: 30,
      predictiveForecasting: true
    };
    
    const result = await db.run(`
      INSERT INTO users (name, email, password_hash, role, preferences)
      VALUES (?, ?, ?, ?, ?)
    `, [name, email, hashedPassword, role, JSON.stringify(defaultPreferences)]);
    
    const newUser = await db.get(`
      SELECT id, name, email, role, preferences, created_at, updated_at
      FROM users 
      WHERE id = ?
    `, [result.lastID]);
    
    newUser.preferences = JSON.parse(newUser.preferences);
    
    res.status(201).json(newUser);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// PUT /api/users/:id - Update user (admin only)
router.put('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    const { name, email, role } = req.body;
    const db = await getDatabase();
    
    // Check if user exists
    const existingUser = await db.get('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if email is already taken by another user
    if (email) {
      const emailTaken = await db.get(`
        SELECT id FROM users WHERE email = ? AND id != ?
      `, [email, req.params.id]);
      
      if (emailTaken) {
        return res.status(400).json({ error: 'Email is already taken' });
      }
    }
    
    // Validate role if provided
    if (role) {
      const validRoles = ['admin', 'manager', 'staff'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ 
          error: 'Invalid role. Must be one of: ' + validRoles.join(', ') 
        });
      }
    }
    
    await db.run(`
      UPDATE users 
      SET name = COALESCE(?, name), 
          email = COALESCE(?, email),
          role = COALESCE(?, role),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, email, role, req.params.id]);
    
    const updatedUser = await db.get(`
      SELECT id, name, email, role, preferences, created_at, updated_at
      FROM users 
      WHERE id = ?
    `, [req.params.id]);
    
    updatedUser.preferences = JSON.parse(updatedUser.preferences);
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /api/users/:id - Delete user (admin only)
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    const db = await getDatabase();
    
    // Prevent admin from deleting themselves
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    
    const result = await db.run('DELETE FROM users WHERE id = ?', [req.params.id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// GET /api/users/stats/overview - Get user statistics (admin only)
router.get('/stats/overview', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    const db = await getDatabase();
    
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as managers,
        SUM(CASE WHEN role = 'staff' THEN 1 ELSE 0 END) as staff
      FROM users
    `);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

export default router;
