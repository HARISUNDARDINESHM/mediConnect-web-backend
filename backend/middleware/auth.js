const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1]; 

  if (!token) {
    console.log('No token provided')
    return res.status(403).json({ message: "No token provided" });
  }
  jwt.verify(token, process.env.secret_key, (err, decoded) => {
    if (err) {
        console.log('Invalid or expired token')
        return res.status(401).json({ message: "Invalid or expired token" });
    }
        req.user = decoded; 
    next();
  });
}

module.exports = verifyToken;
