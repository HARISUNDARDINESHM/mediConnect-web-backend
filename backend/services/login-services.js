const db = require('../config/db');
const jwt = require('jsonwebtoken');

const loginServices = (req, res) => {
  console.log("Incoming request body:", req.body);

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: 'Missing email or password' });
  }

  const sql = 'SELECT * FROM user WHERE email = ? AND password = ?';
  db.query(sql, [email, password], (err, data) => {
    if (err) {
      console.error("SQL error:", err);
      return res.status(500).json({ msg: 'Database error' });
    }

    if (data.length > 0) {
      const token = jwt.sign(
        { id: data[0].id, email: data[0].email },
        process.env.secret_key,
        { expiresIn: '1h' } 
      );

      console.log('login success');
      return res.json({ msg: 'login success', token, data });
    } else {
      console.log('login failed');
      return res.json({ msg: 'login failed' });
    }
  });
};

module.exports = loginServices;
