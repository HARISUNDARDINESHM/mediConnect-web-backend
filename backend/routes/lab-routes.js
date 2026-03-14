// routes/lab-routes.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Fetch all lab test categories
router.get('/lab_test_category', (req, res) => {
  const sql = 'SELECT * FROM lab_test_category ORDER BY title';
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(data);
  });
});

// Fetch clinics by category
router.get('/lab_test_clinic', (req, res) => {
  const { category } = req.query;
  const sql = 'SELECT * FROM lab_test_clinic';
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    if (category && category !== 'all') {
      const filtered = data.filter(row =>
        row.test_category.split(',').map(c => c.trim()).includes(category)
      );
      res.json(filtered);
    } else {
      res.json(data);
    }
  });
});

module.exports = router;
