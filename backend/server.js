require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Ensure Uploads Folder Exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploaded static images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 2. MySQL Database Connection (Using Pool for Stability)
const db = mysql.createPool({

  console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_PASSWORD:", process.env.DB_PASSWORD ? "Loaded" : "Missing");


  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
// Test Connection
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to MySQL Database Pool');
    connection.release();
  }
});

// 3. Multer Storage Setup for Image Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

/* =========================================================
   ROUTES SECTION
   ========================================================= */

// Health Check Endpoint
app.get('/', (req, res) => {
  res.send('🚀 Backend Server is running smoothly!');
});

// GET: Fetch All Portfolio Projects
app.get('/api/projects', (req, res) => {
  const sql = 'SELECT * FROM projects ORDER BY id DESC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Fetch Projects Error:', err);
      return res.status(500).json({ error: 'Database fetch error' });
    }
    res.json(results);
  });
});

// POST: Add New Project with Image File Upload
app.post('/api/projects', upload.single('image'), (req, res) => {
  const { title, category, description } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: 'Please upload an image file' });
  }

  const PORT = process.env.PORT || 5000;
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const sql = 'INSERT INTO projects (title, category, description, image_url) VALUES (?, ?, ?, ?)';
  db.query(sql, [title, category, description || '', imageUrl], (err, result) => {
    if (err) {
      console.error('Insert Project Error:', err);
      return res.status(500).json({ error: 'Database save error' });
    }
    res.status(201).json({
      message: 'Project uploaded successfully!',
      id: result.insertId,
      image_url: imageUrl
    });
  });
});

// DELETE: Remove Project
app.delete('/api/projects/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT image_url FROM projects WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    const deleteSql = 'DELETE FROM projects WHERE id = ?';
    db.query(deleteSql, [id], (err, result) => {
      if (err) {
        console.error('Delete Project Error:', err);
        return res.status(500).json({ error: 'Database delete error' });
      }

      if (results.length > 0 && results[0].image_url) {
        const fileName = results[0].image_url.split('/uploads/')[1];
        if (fileName) {
          const filePath = path.join(__dirname, 'uploads', fileName);
          fs.unlink(filePath, () => {});
        }
      }

      res.json({ message: 'Project deleted successfully' });
    });
  });
});

// POST: Save Client Inquiry
app.post('/api/client-request', (req, res) => {
  const { clientName, clientEmail, clientWhatsapp, projectType, budget, details } = req.body;

  const sql = `INSERT INTO client_requests (clientName, clientEmail, clientWhatsapp, projectType, budget, details) VALUES (?, ?, ?, ?, ?, ?)`;

  db.query(sql, [clientName, clientEmail, clientWhatsapp || '', projectType || '', budget || '', details || ''], (err, result) => {
    if (err) {
      console.error('Client Request Error:', err);
      return res.status(500).json({ error: 'Failed to submit request' });
    }
    res.status(201).json({ message: 'Request submitted successfully!' });
  });
});

// GET: Fetch All Client Requests for Admin
app.get('/api/client-requests', (req, res) => {
  const sql = 'SELECT * FROM client_requests ORDER BY id DESC';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database fetch error' });
    }
    res.json(results);
  });
});

// Admin Login API Route
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const ADMIN_SECRET = process.env.ADMIN_PASSWORD || 'admin123';

  if (password === ADMIN_SECRET) {
    return res.json({ success: true, message: 'Login successful' });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid Password' });
  }
});
// POST: Change Admin Password API
app.post('/api/admin/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const ADMIN_SECRET = process.env.ADMIN_PASSWORD || 'admin123';

  if (currentPassword !== ADMIN_SECRET) {
    return res.status(400).json({ message: 'Current password is incorrect!' });
  }

  // Set new password in environment variable
  process.env.ADMIN_PASSWORD = newPassword;

  return res.json({ message: 'Password updated successfully!' });
});
// DELETE: Client Request by ID
app.delete('/api/client-requests/:id', (req, res) => {
  const { id } = req.params;
  
  // Agar aap database use kar rahe hain:
  // db.query('DELETE FROM client_requests WHERE id = ?', [id], (err, result) => { ... })
  
  return res.json({ message: 'Client request deleted successfully!' });
});

/* =========================================================
   SERVER START
   ========================================================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});