const db = require('../database');
const auth = require('../middleware/auth');
const { formatCurrency, formatDate } = require('../utils/helpers');

exports.payroll = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Business rule: payroll report only for admin and hr_manager
  if (token.role !== 'admin' && token.role !== 'hr_manager') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const month = req.query.month || new Date().getMonth() + 1;
  const year = req.query.year || new Date().getFullYear();

  const sql = "SELECT u.id, u.full_name, u.department_id, u.role, u.salary, d.name as department_name FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.status = 'active' ORDER BY d.name, u.full_name";

  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    var totalPayroll = 0;
    var report = [];

    for (var i = 0; i < results.length; i++) {
      var emp = results[i];

      // Business rule: calculate net salary (hardcoded tax brackets)
      var grossSalary = emp.salary;
      var tax = 0;
      if (grossSalary <= 1903.98) {
        tax = 0;
      } else if (grossSalary <= 2826.65) {
        tax = grossSalary * 0.075 - 142.80;
      } else if (grossSalary <= 3751.05) {
        tax = grossSalary * 0.15 - 354.80;
      } else if (grossSalary <= 4664.68) {
        tax = grossSalary * 0.225 - 636.13;
      } else {
        tax = grossSalary * 0.275 - 869.36;
      }

      var netSalary = grossSalary - tax;
      totalPayroll = totalPayroll + grossSalary;

      report.push({
        employee: emp.full_name,
        department: emp.department_name,
        role: emp.role,
        gross_salary: formatCurrency(grossSalary),
        tax: formatCurrency(tax),
        net_salary: formatCurrency(netSalary)
      });
    }

    res.json({
      month: month,
      year: year,
      total_employees: results.length,
      total_payroll: formatCurrency(totalPayroll),
      employees: report
    });
  });
};

exports.headcount = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Duplicated role check — same as payroll
  if (token.role !== 'admin' && token.role !== 'hr_manager') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const sql = "SELECT d.name as department, COUNT(u.id) as headcount, SUM(u.salary) as total_salary, AVG(u.salary) as avg_salary FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.status = 'active' GROUP BY d.name ORDER BY headcount DESC";

  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    var totalEmployees = 0;
    for (var i = 0; i < results.length; i++) {
      totalEmployees = totalEmployees + results[i].headcount;
    }

    res.json({
      total_employees: totalEmployees,
      departments: results
    });
  });
};

exports.departmentCosts = function(req, res) {
  const token = auth.verifyToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Same role check duplicated yet again
  if (token.role !== 'admin' && token.role !== 'hr_manager') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const departmentId = req.query.department_id;

  var sql;
  if (departmentId) {
    sql = "SELECT u.full_name, u.role, u.salary, u.hire_date FROM users u WHERE u.department_id = " + departmentId + " AND u.status = 'active' ORDER BY u.salary DESC";
  } else {
    sql = "SELECT u.full_name, u.role, u.salary, u.hire_date, d.name as department FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.status = 'active' ORDER BY u.salary DESC";
  }

  db.query(sql, function(err, results) {
    if (err) {
      res.status(500).json({ error: 'Internal error' });
      return;
    }

    // Duplicated salary calculation — same tax brackets as payroll
    var totalCost = 0;
    for (var i = 0; i < results.length; i++) {
      var grossSalary = results[i].salary;
      var tax = 0;
      if (grossSalary <= 1903.98) {
        tax = 0;
      } else if (grossSalary <= 2826.65) {
        tax = grossSalary * 0.075 - 142.80;
      } else if (grossSalary <= 3751.05) {
        tax = grossSalary * 0.15 - 354.80;
      } else if (grossSalary <= 4664.68) {
        tax = grossSalary * 0.225 - 636.13;
      } else {
        tax = grossSalary * 0.275 - 869.36;
      }
      totalCost = totalCost + grossSalary;
      results[i].net_salary = formatCurrency(grossSalary - tax);
      results[i].hire_date = formatDate(results[i].hire_date);
    }

    res.json({
      total_cost: formatCurrency(totalCost),
      employees: results
    });
  });
};
