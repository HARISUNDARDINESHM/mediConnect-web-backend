// index.js - FINAL WORKING VERSION
const express = require('express')
const cors = require('cors')
const categoryRoutes = require('./routes/category-routes');
const loginRoutes = require('./routes/login-routes')
const labRoutes = require('./routes/lab-routes')
const bodyParser = require('body-parser')

// Import ALL pharmacy routes
const pharmacyUserRoutes = require('./routes/pharmacy-routes');
const pharmacyAuthRoutes = require('./routes/pharmacy-routes/pharmacy-auth');
const pharmacyMedicineRoutes = require('./routes/pharmacy-routes/pharmacy-medicine');
const pharmacySalesRoutes = require('./routes/pharmacy-routes/pharmacy-sales');
const customerRequestsRoutes = require('./routes/pharmacy-routes/customer-requests');

const app = express()
const PORT = process.env.PORT || 5000;

// CORS middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(bodyParser.json())

// Routes
app.use('/', loginRoutes)
app.use('/api', categoryRoutes); 
app.use('/api/lab', labRoutes)

// Public pharmacy routes (for regular users)
app.use('/api/userpharmacy', pharmacyUserRoutes);

// Protected pharmacy admin routes (for pharmacy owners)
app.use('/api/pharmacy/auth', pharmacyAuthRoutes);
app.use('/api/pharmacy/medicines', pharmacyMedicineRoutes);
app.use('/api/pharmacy/sales', pharmacySalesRoutes);
app.use('/api/pharmacy/requests', customerRequestsRoutes);

// Test routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend server is running!' });
});

app.get('/api/pharmacy/auth/test', (req, res) => {
  res.json({ message: 'Pharmacy auth API is working!' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Server failed to start:', err);
    throw err;
  }
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📝 Test URLs:`);
  console.log(`   - http://localhost:${PORT}/api/test`);
  console.log(`   - http://localhost:${PORT}/api/pharmacy/auth/test`);
  console.log(`   - http://localhost:${PORT}/api/pharmacy/sales/test`);
  console.log(`   - http://localhost:${PORT}/api/pharmacy/requests/test`);
});