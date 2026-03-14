// routes/pharmacy-routes/pharmacy-sales.js
const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const verifyPharmacyToken = require('../../middleware/verifyPharmacy');

// Get sales dashboard data
router.get('/dashboard', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;

  console.log('Fetching dashboard data for pharmacy:', pharmacyId);

  // Simple query that works with your existing database structure
  const sql = `
    SELECT 
      COUNT(DISTINCT pm.medicine_id) as total_medicines,
      COALESCE(SUM(pm.stock_qty), 0) as total_stock,
      SUM(CASE WHEN pm.stock_qty = 0 OR pm.stock_qty IS NULL THEN 1 ELSE 0 END) as out_of_stock
    FROM pharmacy_medicine pm
    WHERE pm.pharmacy_id = ?
  `;

  db.query(sql, [pharmacyId], (err, results) => {
    if (err) {
      console.error('Database error in dashboard:', err);
      return res.status(500).json({ 
        message: 'Database error', 
        error: err.message,
        sql: sql // Include the SQL for debugging
      });
    }

    console.log('Dashboard results:', results[0]);
    
    // Add default values for missing fields
    const dashboardData = {
      total_medicines: results[0].total_medicines || 0,
      total_stock: results[0].total_stock || 0,
      out_of_stock: results[0].out_of_stock || 0,
      total_orders: 0 // Default value since orders table might not exist yet
    };

    res.json(dashboardData);
  });
});

// Get recent orders - simplified version
router.get('/recent-orders', verifyPharmacyToken, (req, res) => {
  const pharmacyId = req.pharmacy.pharmacyId;

  console.log('Fetching recent orders for pharmacy:', pharmacyId);

  // Return empty array for now since orders table might not exist
  res.json([]);
});

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Pharmacy sales API is working!' });
});

module.exports = router;