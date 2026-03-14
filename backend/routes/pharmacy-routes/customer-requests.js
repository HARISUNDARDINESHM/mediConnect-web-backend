// routes/pharmacy-routes/customer-requests.js - UPDATED VERSION
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const verifyPharmacyToken = require('../../middleware/verifyPharmacy');

// Get customer medicine requests for SPECIFIC pharmacy
router.get('/medicine-requests', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;

  console.log('📋 Fetching requests for pharmacy:', {
    pharmacyId: pharmacyId,
    pharmacyName: req.pharmacy.pharmacyName
  });

  // UPDATED SQL - only show requests targeted to this specific pharmacy
  const sql = `
    SELECT 
      ur.*, 
      u.name as user_name, 
      u.phone as user_phone, 
      u.email as user_email,
      u.address as user_address,
      m.medicine_id,
      m.name as actual_medicine_name,
      m.category,
      m.price,
      m.offer_rate,
      m.public_rating,
      m.medicine_img,
      p.pharmacy_name as target_pharmacy_name
    FROM user_requests ur
    LEFT JOIN user u ON ur.user_id = u.user_id
    LEFT JOIN medicine m ON ur.medicine_id = m.medicine_id
    LEFT JOIN pharmacy p ON ur.pharmacy_id = p.pharmacy_id
    WHERE ur.pharmacy_id = ?  -- CRITICAL CHANGE: Filter by pharmacy_id instead of location
    ORDER BY ur.created_at DESC
  `;

  db.query(sql, [pharmacyId], (err, results) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Database error', error: err });
    }
    
    console.log(`✅ Found ${results.length} requests specifically for pharmacy ${pharmacyId}`);
    res.json(results);
  });
});

// Update request status - also verify pharmacy ownership
router.put('/update-request/:id', verifyPharmacyToken, (req, res) => {
  const { status } = req.body;
  const requestId = req.params.id;
  const pharmacyId = req.pharmacy.pharmacyId;

  console.log('🔄 Updating request status:', {
    requestId,
    status,
    pharmacyId
  });

  // UPDATED: Verify the request belongs to this pharmacy
  const sql = `
    UPDATE user_requests 
    SET status = ? 
    WHERE id = ? AND pharmacy_id = ?
  `;
  
  db.query(sql, [status, requestId, pharmacyId], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to update request', error: err });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Request not found or you do not have permission to update this request' 
      });
    }
    
    res.json({ message: 'Request updated successfully' });
  });
});

// Test route
router.get('/test', verifyPharmacyToken, (req, res) => {
  res.json({ 
    message: 'Customer requests API is working!',
    pharmacy: {
      id: req.pharmacy.pharmacyId,
      name: req.pharmacy.pharmacyName,
      district: req.pharmacy.district,
      city: req.pharmacy.city
    }
  });
});

module.exports = router;