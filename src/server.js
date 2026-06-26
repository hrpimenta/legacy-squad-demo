const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const authController = require('./controllers/authController');
const userController = require('./controllers/userController');
const reportController = require('./controllers/reportController');

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Auth routes
app.post('/api/login', authController.login);
app.post('/api/register', authController.register);

// User routes
app.get('/api/users', userController.getAll);
app.get('/api/users/:id', userController.getById);
app.put('/api/users/:id', userController.update);
app.delete('/api/users/:id', userController.remove);
app.post('/api/users/:id/promote', userController.promote);
app.get('/api/users/:id/salary-history', userController.salaryHistory);

// Report routes
app.get('/api/reports/payroll', reportController.payroll);
app.get('/api/reports/headcount', reportController.headcount);
app.get('/api/reports/department-costs', reportController.departmentCosts);

const PORT = 3000;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});

module.exports = app;
