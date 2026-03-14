
const db=require('../config/db')

const registerServices=(req,res)=>{ 

console.log('req body ', req.body);

  const { name, phone, address, password, email, rePassword } = req.body;

  if (!name || !phone || !address || !password || !email || !rePassword) {
    console.log('Enter all the fields without failed');
    return res.status(400).json({ msg: 'Enter all the fields without failed' });
  }

  if (password !== rePassword) {
    console.log('Passwords do not match');
    return res.status(400).json({ msg: 'Passwords do not match' });
  }
  const checkSql = "SELECT * FROM user WHERE email = ?";
  db.query(checkSql, [email], (checkErr, checkData) => {
    if (checkErr) {
      console.log('SQL Error - email check', checkErr);
      return res.status(500).json({ msg: 'Database error' });
    }

    if (checkData.length > 0) {
      return res.status(400).json({ msg: 'Email already registered' });
    }

    const insertSql = "INSERT INTO user (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)";
    db.query(insertSql, [name, email, password, phone, address], (err, data) => {
      if (err) {
        console.log('SQL Error - insertion', err);
        return res.status(500).json({ msg: 'Insertion error' });
      } else {
        console.log('User registered successfully');
        return res.json({ msg: 'User created successfully' });
      }
    });
  });
}
module.exports=registerServices