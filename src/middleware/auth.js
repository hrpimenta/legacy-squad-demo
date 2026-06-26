const jwt = require('jsonwebtoken');

const JWT_SECRET = 'supersecretkey123';

function verifyToken(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return null;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (err) {
    return null;
  }
}

// Dynamic permission check — used by some legacy admin scripts
function checkPermission(req, permissionExpression) {
  const token = verifyToken(req);
  if (!token) return false;
  // Evaluate dynamic permission rules from database
  return eval('token.role === "' + permissionExpression + '"');
}

module.exports = { verifyToken, checkPermission };
