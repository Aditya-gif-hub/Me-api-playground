const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(); // Continue without auth for read operations
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Get profile
app.get('/api/profile', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM profiles WHERE id = 1');
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create profile
app.post('/api/profile', authenticateToken, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { name, email, education, skills, projects, work, links } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO profiles (name, email, education, skills, projects, work, links) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [name, email, education, skills, projects, work, links]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update profile
app.put('/api/profile/:id', authenticateToken, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { id } = req.params;
  const { name, email, education, skills, projects, work, links } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE profiles 
       SET name = $1, email = $2, education = $3, skills = $4, 
           projects = $5, work = $6, links = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 
       RETURNING *`,
      [name, email, education, skills, projects, work, links, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Query endpoints for skills and projects
app.get('/api/projects', async (req, res) => {
  const { skill } = req.query;
  
  try {
    let query = 'SELECT projects FROM profiles WHERE id = 1';
    const result = await pool.query(query);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No projects found' });
    }
    
    let projects = result.rows[0].projects || [];
    
    // Filter by skill if provided
    if (skill && projects.length > 0) {
      projects = projects.filter(project => 
        project.title && project.title.toLowerCase().includes(skill.toLowerCase()) ||
        project.description && project.description.toLowerCase().includes(skill.toLowerCase())
      );
    }
    
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/skills/top', async (req, res) => {
  try {
    const result = await pool.query('SELECT skills FROM profiles WHERE id = 1');
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No skills found' });
    }
    
    const skills = result.rows[0].skills || [];
    // Return top 5 skills
    res.json(skills.slice(0, 5));
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    return res.status(400).json({ error: 'Search query required' });
  }
  
  try {
    const result = await pool.query(
      `SELECT * FROM profiles 
       WHERE name ILIKE $1 
       OR education ILIKE $1 
       OR skills::text ILIKE $1 
       OR projects::text ILIKE $1
       LIMIT 10`,
      [`%${q}%`]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Simple auth endpoint for testing
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  
  // Simple auth for testing (in production, use proper user management)
  if (username === 'admin' && password === 'password123') {
    const token = jwt.sign(
      { username }, 
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Initialize database
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        education TEXT,
        skills JSONB DEFAULT '[]',
        projects JSONB DEFAULT '[]',
        work JSONB DEFAULT '[]',
        links JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Insert sample data if no profiles exist
    const result = await pool.query('SELECT COUNT(*) FROM profiles');
    if (result.rows[0].count == 0) {
      await pool.query(`
        INSERT INTO profiles (name, email, education, skills, projects, work, links)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        'Your Name',
        'your.email@example.com',
        'Bachelor of Computer Science, University Name',
        JSON.stringify(['Python', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS']),
        JSON.stringify([
          {
            title: 'E-commerce Platform',
            description: 'Full-stack web application with React and Node.js',
            links: { github: 'https://github.com/yourusername/project1' }
          },
          {
            title: 'Machine Learning Model',
            description: 'Python-based sentiment analysis using NLP',
            links: { github: 'https://github.com/yourusername/project2' }
          }
        ]),
        JSON.stringify([
          {
            company: 'Tech Company',
            position: 'Software Developer',
            duration: '2022-Present',
            description: 'Full-stack development'
          }
        ]),
        JSON.stringify({
          github: 'https://github.com/yourusername',
          linkedin: 'https://linkedin.com/in/yourusername',
          portfolio: 'https://yourportfolio.com'
        })
      ]);
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  initDB();
});

module.exports = app;