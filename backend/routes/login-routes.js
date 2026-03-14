const express = require('express');
const router = express.Router();
const db = require('../config/db');
const registerServices = require('../services/register-services')
const loginServices =require('../services/login-services')

// Register Route
router.post('/register',registerServices);

// Login Route
router.post('/login',loginServices);

router.get('/', (req, res) => {
  res.send('Hello');
});

module.exports = router;
