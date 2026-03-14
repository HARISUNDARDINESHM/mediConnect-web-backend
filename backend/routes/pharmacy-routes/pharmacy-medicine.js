const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const verifyPharmacyToken = require('../../middleware/verifyPharmacy');

// Get all medicines for a pharmacy
// Get pharmacy's medicines (only the ones they've added)
router.get('/my-medicines', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;

  const sql = `
    SELECT 
      m.*, 
      pm.stock_qty, 
      pm.price_override, 
      pm.id as pharmacy_medicine_id,
      pm.pharmacy_id
    FROM pharmacy_medicine pm
    INNER JOIN medicine m ON m.medicine_id = pm.medicine_id 
    WHERE pm.pharmacy_id = ?
    ORDER BY m.name
  `;

  db.query(sql, [pharmacyId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err });
    }
    res.json(results);
  });
});

// Get available medicines (ones NOT added by this pharmacy yet)
router.get('/available-medicines', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;

  const sql = `
    SELECT m.* 
    FROM medicine m
    WHERE m.medicine_id NOT IN (
      SELECT pm.medicine_id 
      FROM pharmacy_medicine pm 
      WHERE pm.pharmacy_id = ?
    )
    ORDER BY m.name
  `;

  db.query(sql, [pharmacyId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err });
    }
    res.json(results);
  });
});

// Add medicine to pharmacy - FIXED VERSION
router.post('/add-medicine', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;
  const { medicine_id, stock_qty, price_override } = req.body;

  console.log('📦 Add Medicine Request:', {
    pharmacyId,
    medicine_id,
    stock_qty,
    price_override
  });

  // Validate required fields
  if (!medicine_id || stock_qty === undefined) {
    return res.status(400).json({ 
      message: 'Medicine ID and stock quantity are required' 
    });
  }

  // SIMPLIFIED SQL without updated_at column
  const sql = `
    INSERT INTO pharmacy_medicine (pharmacy_id, medicine_id, stock_qty, price_override, created_at)
    VALUES (?, ?, ?, ?, NOW())
    ON DUPLICATE KEY UPDATE 
      stock_qty = VALUES(stock_qty), 
      price_override = VALUES(price_override)
  `;

  const values = [
    pharmacyId, 
    medicine_id, 
    stock_qty, 
    price_override || null
  ];

  console.log('📊 SQL Values:', values);

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ 
        message: 'Failed to add medicine', 
        error: err.message,
        sqlError: err.sqlMessage 
      });
    }

    console.log('✅ Medicine added successfully:', result);
    res.json({ 
      message: 'Medicine added successfully', 
      id: result.insertId,
      affectedRows: result.affectedRows 
    });
  });
});

// Update medicine details - FIXED VERSION
router.put('/update-medicine/:id', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;
  const pharmacyMedicineId = req.params.id;
  const { stock_qty, price_override } = req.body;

  // SIMPLIFIED SQL without updated_at
  const sql = `
    UPDATE pharmacy_medicine 
    SET stock_qty = ?, price_override = ?
    WHERE id = ? AND pharmacy_id = ?
  `;

  db.query(sql, [stock_qty, price_override, pharmacyMedicineId, pharmacyId], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to update medicine', error: err.message });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    res.json({ message: 'Medicine updated successfully' });
  });
});


// Remove medicine from pharmacy
router.delete('/remove-medicine/:id', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;
  const pharmacyMedicineId = req.params.id;

  const sql = 'DELETE FROM pharmacy_medicine WHERE id = ? AND pharmacy_id = ?';
  
  db.query(sql, [pharmacyMedicineId, pharmacyId], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to remove medicine', error: err });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    res.json({ message: 'Medicine removed successfully' });
  });
});

module.exports = router;