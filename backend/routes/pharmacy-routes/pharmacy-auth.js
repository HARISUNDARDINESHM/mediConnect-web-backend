const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../../config/db');

// Test route to check if API is working
router.get('/test', (req, res) => {
  res.json({ message: 'Pharmacy auth API is working!' });
});

// Pharmacy Register
router.post('/register', async (req, res) => {
  console.log('Register request:', req.body);
  
  const {
    pharmacy_name,
    owner_name,
    license_number,
    email,
    phone,
    password,
    district,
    city,
    address
  } = req.body;

  try {
    // Check if pharmacy already exists
    const checkSql = 'SELECT * FROM pharmacy WHERE email = ? OR license_number = ?';
    db.query(checkSql, [email, license_number], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Database error', error: err });
      }
      
      if (results.length > 0) {
        return res.status(400).json({ message: 'Pharmacy already exists with this email or license number' });
      }

      // Insert pharmacy (password is optional for now)
      const insertSql = `
        INSERT INTO pharmacy 
        (pharmacy_name, owner_name, license_number, email, phone, district, city, address, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;
      
      db.query(insertSql, [
        pharmacy_name,
        owner_name,
        license_number,
        email,
        phone,
        district,
        city,
        address
      ], (err, result) => {
        if (err) {
          console.error('Insert error:', err);
          return res.status(500).json({ message: 'Registration failed', error: err });
        }
        
        res.status(201).json({ 
          message: 'Pharmacy registered successfully',
          pharmacyId: result.insertId 
        });
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Pharmacy Login - Only email validation for now
router.post('/login', (req, res) => {
  console.log('Login request received:', req.body);
  
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  const sql = 'SELECT * FROM pharmacy WHERE email = ?';
  
  db.query(sql, [email], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err });
    }

    if (results.length === 0) {
      return res.status(400).json({ message: 'Pharmacy not found with this email' });
    }

    const pharmacy = results[0];
    console.log('Found pharmacy:', pharmacy.pharmacy_name);

    // Generate token - No password validation for now
    const token = jwt.sign(
      { pharmacyId: pharmacy.pharmacy_id, email: pharmacy.email },
      process.env.JWT_SECRET || 'mharisd',
      { expiresIn: '24h' }
    );

    console.log('Login successful for pharmacy:', pharmacy.pharmacy_name);
    
    res.json({
      message: 'Login successful',
      token,
      pharmacy: {
        pharmacy_id: pharmacy.pharmacy_id,
        pharmacy_name: pharmacy.pharmacy_name,
        owner_name: pharmacy.owner_name,
        email: pharmacy.email,
        phone: pharmacy.phone,
        district: pharmacy.district,
        city: pharmacy.city,
        address: pharmacy.address
      }
    });
  });
});

// Get all pharmacies (for testing)
router.get('/pharmacies', (req, res) => {
  const sql = 'SELECT pharmacy_id, pharmacy_name, email FROM pharmacy';
  
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err });
    }
    
    res.json(results);
  });
});

module.exports = router;