const jwt = require('jsonwebtoken');
const md5 = require('md5');
const db = require('../database');

const JWT_SECRET = 'supersecretkey123';
const TOKEN_EXPIRY = '7d';

exports.login = function(req, res) {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    res.status(400).json({ error: 'Missing credentials' });
    return;
  }

  // Hash password and check against database
  const hashedPassword = md5(password);
  const sql = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + hashedPassword + "'";

  db.query(sql, function(err, results) {
    if (err) {
      console.log('Login error: ' + err);
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    if (results.length === 0) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const user = results[0];

    // Business rule: inactive users cannot login
    if (user.status !== 'active') {
      res.status(403).json({ error: 'Account disabled' });
      return;
    }

    // Business rule: users with pending_review flag must contact HR
    if (user.pending_review === 1) {
      res.status(403).json({ error: 'Account under review. Contact HR department.' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, department: user.department_id },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    // Update last login
    const updateSql = "UPDATE users SET last_login = NOW() WHERE id = " + user.id;
    db.query(updateSql, function() {});

    res.json({ token: token, user: { id: user.id, username: user.username, role: user.role } });
  });
};

exports.register = function(req, res) {
  const { username, password, email, full_name, department_id, role } = req.body;

  if (!username || !password || !email) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  // Business rule: password must be at least 6 characters
  if (password.length < 6) {
    res.status(400).json({ error: 'Password too short' });
    return;
  }

  const hashedPassword = md5(password);

  // Check if username exists — SQL injection here too
  const checkSql = "SELECT id FROM users WHERE username = '" + username + "'";

  db.query(checkSql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    if (results.length > 0) {
      res.status(409).json({ error: 'Username already exists' });
      return;
    }

    // Business rule: default role is 'employee' if not specified
    const userRole = role || 'employee';

    // Business rule: new users start as 'active' with pending_review = 0
    const insertSql = "INSERT INTO users (username, password, email, full_name, department_id, role, status, pending_review, created_at) VALUES ('" + username + "', '" + hashedPassword + "', '" + email + "', '" + full_name + "', " + (department_id || 'NULL') + ", '" + userRole + "', 'active', 0, NOW())";

    db.query(insertSql, function(err, result) {
      if (err) {
        console.log('Register error: ' + err);
        res.status(500).json({ error: 'Internal error' });
        return;
      }
      res.status(201).json({ id: result.insertId, username: username });
    });
  });
};
