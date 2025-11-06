const express = require('express');
// Use native bcrypt
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

// Initialize Express app
const app = express();
app.use(express.json());

// Add request logging (minimal)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Database setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://teacherhome:teacherhome@db:5432/teacherhome'
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'healthy',
      timestamp: result.rows[0].now
    });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(500).json({ status: 'unhealthy', error: err.message });
  }
});

// Test bcrypt endpoint
app.post('/auth/test-bcrypt', async (req, res) => {
  try {
    const { password } = req.body;
    // Minimal logging; avoid printing secrets in production
    console.log('Running bcrypt test');

    const hash = await bcrypt.hash(password, 10);
    const match = await bcrypt.compare(password, hash);

    res.json({ hash, match });
  } catch (err) {
    console.error('Bcrypt test error:', err && err.message);
    res.status(500).json({ error: 'Bcrypt test failed', details: err.message });
  }
});

// Login endpoint
app.post('/auth/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ error: 'Email and password required' });
    }

    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    console.log('Database query result:', result.rows);

    if (result.rows.length === 0) {
      console.log('User not found');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    console.log('User found:', { id: user.id, email: user.email });
    
    try {
      console.log('Comparing password:', password);
      console.log('With hash:', user.password_hash);
      
      const isValid = await bcrypt.compare(password, user.password_hash);
      console.log('Password valid:', isValid);
      
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const response = {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        token: 'test-token'
      };

      console.log('Sending response:', response);
      return res.json(response);
    } catch (bcryptError) {
      console.error('Bcrypt error:', bcryptError);
      return res.status(500).json({ error: 'Authentication error', details: bcryptError.message });
    }
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Start server
const port = process.env.PORT || 4000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Bcrypt test server listening on port ${port}`);
});