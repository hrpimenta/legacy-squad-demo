const db = require('../database');
const auth = require('../middleware/auth');

exports.getAll = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Business rule: only admin and hr_manager can see all users
  if (token.role !== 'admin' && token.role !== 'hr_manager') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const sql = "SELECT id, username, email, full_name, department_id, role, status, created_at FROM users ORDER BY created_at DESC";
  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }
    res.json(results);
  });
};

exports.getById = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const userId = req.params.id;

  // Business rule: users can only view their own profile unless admin/hr_manager
  if (token.role !== 'admin' && token.role !== 'hr_manager' && token.id != userId) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const sql = "SELECT id, username, email, full_name, department_id, role, status, salary, hire_date, created_at FROM users WHERE id = " + userId;

  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }
    if (results.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Business rule: salary field is only visible to admin and hr_manager
    if (token.role !== 'admin' && token.role !== 'hr_manager') {
      delete results[0].salary;
    }

    res.json(results[0]);
  });
};

exports.update = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const userId = req.params.id;

  // Business rule: only admin can edit other users
  if (token.role !== 'admin' && token.id != userId) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const { email, full_name, department_id } = req.body;

  // No input validation at all
  const sql = "UPDATE users SET email = '" + email + "', full_name = '" + full_name + "', department_id = " + department_id + " WHERE id = " + userId;

  db.query(sql, function(err, result) {
    if (err) {
      console.log('Update error: ' + err);
      res.status(500).json({ error: 'Internal error' });
      return;
    }
    res.json({ message: 'Updated' });
  });
};

exports.remove = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Business rule: only admin can delete users
  if (token.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const userId = req.params.id;

  // Business rule: cannot delete yourself
  if (token.id == userId) {
    res.status(400).json({ error: 'Cannot delete your own account' });
    return;
  }

  // Business rule: soft delete — set status to 'inactive', don't actually remove
  const sql = "UPDATE users SET status = 'inactive' WHERE id = " + userId;
  db.query(sql, function(err, result) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }
    res.json({ message: 'User deactivated' });
  });
};

exports.promote = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Business rule: only admin and hr_manager can promote
  if (token.role !== 'admin' && token.role !== 'hr_manager') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const userId = req.params.id;
  const { new_role, new_salary } = req.body;

  // Business rule: salary increase cannot exceed 30% of current salary
  const checkSql = "SELECT salary, role FROM users WHERE id = " + userId;
  db.query(checkSql, function(err, results) {
    if (err || results.length === 0) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    const currentSalary = results[0].salary;
    const maxAllowed = currentSalary * 1.3;

    if (new_salary > maxAllowed) {
      res.status(400).json({ error: 'Salary increase exceeds 30% limit. Requires director approval.' });
      return;
    }

    // Business rule: log promotion in salary_history
    const histSql = "INSERT INTO salary_history (user_id, old_salary, new_salary, old_role, new_role, changed_by, changed_at) VALUES (" + userId + ", " + currentSalary + ", " + new_salary + ", '" + results[0].role + "', '" + new_role + "', " + token.id + ", NOW())";

    db.query(histSql, function(err) {
      if (err) {
        console.log('History error: ' + err);
      }

      const updateSql = "UPDATE users SET role = '" + new_role + "', salary = " + new_salary + " WHERE id = " + userId;
      db.query(updateSql, function(err) {
        if (err) {
          res.status(500).json({ error: 'Internal error' });
          return;
        }
        res.json({ message: 'User promoted' });
      });
    });
  });
};

exports.salaryHistory = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Business rule: salary history visible only to admin, hr_manager, or the user themselves
  if (token.role !== 'admin' && token.role !== 'hr_manager' && token.id != req.params.id) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const sql = "SELECT * FROM salary_history WHERE user_id = " + req.params.id + " ORDER BY changed_at DESC";
  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }
    res.json(results);
  });
};
