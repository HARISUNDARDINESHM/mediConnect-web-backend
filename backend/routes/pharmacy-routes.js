// routes/pharmacy-routes.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');        // your db connection (same pattern as other routes)
const verifyToken = require('../middleware/auth'); // optional - reuse your auth middleware

// GET /api/pharmacies?city=&district=
// Public endpoint to list pharmacies (filter by city/district optional)
router.get('/pharmacies', (req, res) => {
  const { city, district } = req.query;
  let sql = 'SELECT * FROM pharmacy';
  const params = [];

  if (city && district) {
    sql += ' WHERE city = ? AND district = ?';
    params.push(city, district);
  } else if (city) {
    sql += ' WHERE city = ?';
    params.push(city);
  } else if (district) {
    sql += ' WHERE district = ?';
    params.push(district);
  }

  sql += ' ORDER BY pharmacy_name';

  db.query(sql, params, (err, rows) => {
    if (err) {
      console.error('DB error /pharmacies', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    res.json(rows);// index.js - FIXED VERSION
  });
});
// GET /api/pharmacies/:id
// Public endpoint for single pharmacy details
router.get('/pharmacies/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'SELECT * FROM pharmacy WHERE pharmacy_id = ? LIMIT 1';
  db.query(sql, [id], (err, rows) => {
    if (err) {
      console.error('DB error /pharmacies/:id', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'Pharmacy not found' });
    res.json(rows[0]);
  });
});

// // GET /api/medicines?pharmacy_id=&category=&search=
// // Extended medicines endpoint — if pharmacy_id present, returns medicines stocked by that pharmacy (join)
// router.get('/medicines', (req, res) => {
//   const { pharmacy_id, category, search } = req.query;

//   if (pharmacy_id) {
//     // Use join to return medicine fields for medicines stocked by the pharmacy
//     let sql = `
//       SELECT m.*,
//              pm.stock_qty,
//              COALESCE(pm.price_override, m.price) AS effective_price
//       FROM medicine m
//       JOIN pharmacy_medicine pm ON pm.medicine_id = m.medicine_id
//       WHERE pm.pharmacy_id = ?
//     `;
//     const params = [pharmacy_id];

//     if (category) {
//       sql += ' AND m.category = ?';
//       params.push(category);
//     }

//     if (search) {
//       sql += ' AND m.name LIKE ?';
//       params.push(`%${search}%`);
//     }

//     sql += ' ORDER BY m.name';

//     db.query(sql, params, (err, rows) => {
//       if (err) {
//         console.error('DB error /medicines (pharmacy_id)', err);
//         return res.status(500).json({ message: 'Database error', error: err.message });
//       }
//       res.json(rows);
//     });

//   } else {
//     // Existing behavior: return all medicines (optionally filtered)
//     let sql = 'SELECT * FROM medicine';
//     const params = [];
//     const filters = [];

//     if (category) {
//       filters.push('category = ?');
//       params.push(category);
//     }
//     if (search) {
//       filters.push('name LIKE ?');
//       params.push(`%${search}%`);
//     }

//     if (filters.length) sql += ' WHERE ' + filters.join(' AND ');

//     sql += ' ORDER BY name';

//     db.query(sql, params, (err, rows) => {
//       if (err) {
//         console.error('DB error /medicines', err);
//         return res.status(500).json({ message: 'Database error', error: err.message });
//       }
//       res.json(rows);
//     });
//   }
// });

// GET /api/pharmacy-medicines
router.get('/pharmacy-medicines', (req, res) => {
  const { pharmacy_id } = req.query;
  
  if (!pharmacy_id) {
    return res.status(400).json({ message: 'pharmacy_id is required' });
  }

  const sql = `
    SELECT 
      m.medicine_id,
      m.name,
      m.medicine_img,
      m.description,
      m.category,
      m.public_rating,
      m.offer_rate,
      pm.stock_qty,
      COALESCE(pm.price_override, m.price) AS effective_price,
      m.price as original_price
    FROM pharmacy_medicine pm
    INNER JOIN medicine m ON m.medicine_id = pm.medicine_id
    WHERE pm.pharmacy_id = ?
    ORDER BY m.name
  `;
  
  db.query(sql, [pharmacy_id], (err, rows) => {
    if (err) {
      console.error('DB error /pharmacy-medicines', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    res.json(rows);
  });
});
// Optional helper: GET /api/user/me  (returns user row based on token)
// If your frontend depends on fetching current user's city/district for prefill
router.get('/user/me', verifyToken, (req, res) => {
  // verifyToken middleware must set req.user or req.user_id depending on your implementation.
  // Here we assume verifyToken sets req.user_id
  const userId = req.user_id || req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  const sql = 'SELECT user_id, name, email, district, city, phone, address FROM user WHERE user_id = ? LIMIT 1';
  db.query(sql, [userId], (err, rows) => {
    if (err) {
      console.error('DB error /user/me', err);
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  });
});

module.exports = router;
