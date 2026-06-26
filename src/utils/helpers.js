function formatCurrency(value) {
  return 'R$ ' + value.toFixed(2).replace('.', ',');
}

function formatDate(date) {
  if (!date) return '';
  var d = new Date(date);
  return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
}

// Dead code — was used for CSV export, removed from routes but function kept
function generateCSV(data, columns) {
  var header = columns.join(';');
  var rows = [];
  for (var i = 0; i < data.length; i++) {
    var row = [];
    for (var j = 0; j < columns.length; j++) {
      row.push(data[i][columns[j]] || '');
    }
    rows.push(row.join(';'));
  }
  return header + '\n' + rows.join('\n');
}

// Dead code — old password validation, replaced by inline check in authController
function validatePassword(password) {
  if (!password) return false;
  if (password.length < 6) return false;
  return true;
}

// Dead code — old role check, replaced by inline checks everywhere
function isAdmin(user) {
  return user.role === 'admin';
}

function isManager(user) {
  return user.role === 'admin' || user.role === 'hr_manager';
}

module.exports = { formatCurrency, formatDate, generateCSV, validatePassword, isAdmin, isManager };
