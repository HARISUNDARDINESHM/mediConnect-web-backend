// routes/category-routes.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/auth');




// ✅ Protected route - Fetch medicine categories
router.get('/categories', verifyToken, (req, res) => {
  const sql = 'SELECT * FROM categories';
  db.query(sql, (err, data) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(data);
  });
});

// ✅ Protected route - Fetch medicines by category
router.get('/medicines', verifyToken, (req, res) => {
  const { category } = req.query;
  console.log('🔍 Medicine request for category:', category);

  let sql = 'SELECT * FROM medicine';
  const params = [];

  if (category && category !== 'all') {
    sql += ' WHERE category = ?';
    params.push(category);
  }

  console.log('🔍 SQL Query:', sql);
  console.log('🔍 SQL Parameters:', params);

  db.query(sql, params, (err, data) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    console.log(`✅ Found ${data.length} medicines for category: ${category}`);
    res.json(data);
  });
});

// GET /api/doctors?category_title=...
router.get('/doctors', (req, res) => {
  const { category_title } = req.query;

  let sql = 'SELECT * FROM doctor';
  const params = [];

  if (category_title && category_title.toLowerCase() !== 'all') {
    sql += ' WHERE category_title = ?';
    params.push(category_title);
  }

  db.query(sql, params, (err, data) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }

    res.json(data);
  });
});

// GET doctor categories (protected)
router.get('/doctor-categories', verifyToken, (req, res) => {
  const sql = 'SELECT * FROM doctor_category';
  db.query(sql, (err, data) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    res.json(data);
  });
});

// routes/category-routes.js  (append near other routes)
router.get('/doctor-videocall-categories', (req, res) => {
  // Note: This route is intentionally public for now. Add verifyToken if you want protected access.
  const sql = 'SELECT * FROM doctor_videocall_category ORDER BY title';
  db.query(sql, (err, data) => {
    if (err) {
      console.error('❌ DB error (videocall categories):', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    res.json(data);
  });
});


module.exports = router;
