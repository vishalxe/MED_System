import express from 'express';
import { getDatabase } from '../database/init.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = express.Router();

// POST /api/auth/login - User login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required' 
      });
    }
    
    const db = await getDatabase();
    
    // Find user by email
    const user = await db.get(`
      SELECT id, name, email, password_hash, role, preferences
      FROM users 
      WHERE email = ?
    `, [email]);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    
    // Parse preferences
    const preferences = JSON.parse(user.preferences);
    
    // Return user data without password
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences
      }
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/register - User registration (admin only for now)
router.post('/register', async (req, res) => {
  try {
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
    
    // Generate JWT token for new user
    const token = jwt.sign(
      { 
        id: result.lastID, 
        email: email, 
        role: role 
      },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    
    const newUser = await db.get(`
      SELECT id, name, email, role, preferences, created_at, updated_at
      FROM users 
      WHERE id = ?
    `, [result.lastID]);
    
    const preferences = JSON.parse(newUser.preferences);
    
    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        preferences
      }
    });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/verify - Verify JWT token
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }
    
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
    
    const db = await getDatabase();
    
    // Get user data
    const user = await db.get(`
      SELECT id, name, email, role, preferences
      FROM users 
      WHERE id = ?
    `, [decoded.id]);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    const preferences = JSON.parse(user.preferences);
    
    res.json({
      valid: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    
    console.error('Error verifying token:', error);
    res.status(500).json({ error: 'Token verification failed' });
  }
});

// POST /api/auth/logout - User logout (client-side token removal)
router.post('/logout', (req, res) => {
  // Since we're using JWT tokens, logout is handled client-side by removing the token
  // This endpoint exists for consistency and potential future server-side token blacklisting
  res.json({ message: 'Logged out successfully' });
});

// POST /api/auth/refresh - Refresh JWT token
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }
    
    // Verify the current token (even if expired)
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key', {
      ignoreExpiration: true
    });
    
    const db = await getDatabase();
    
    // Get user data
    const user = await db.get(`
      SELECT id, name, email, role, preferences
      FROM users 
      WHERE id = ?
    `, [decoded.id]);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    // Generate new token
    const newToken = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    
    const preferences = JSON.parse(user.preferences);
    
    res.json({
      token: newToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences
      }
    });
  } catch (error) {
    console.error('Error refreshing token:', error);
    res.status(401).json({ error: 'Token refresh failed' });
  }
});

export default router;
