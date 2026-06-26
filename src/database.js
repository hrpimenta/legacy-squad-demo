const mysql = require('mysql');

// TODO: move to config file someday
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'admin123',
  database: 'hr_management'
});

connection.connect(function(err) {
  if (err) {
    console.log('Database connection failed: ' + err);
    return;
  }
  console.log('Connected to database');
});

function query(sql, callback) {
  connection.query(sql, function(err, results) {
    if (err) {
      console.log('Query error: ' + err);
      callback(err, null);
      return;
    }
    callback(null, results);
  });
}

function queryWithParams(sql, params, callback) {
  connection.query(sql, params, function(err, results) {
    if (err) {
      console.log('Query error: ' + err);
      callback(err, null);
      return;
    }
    callback(null, results);
  });
}

module.exports = { connection, query, queryWithParams };
