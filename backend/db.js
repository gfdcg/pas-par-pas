const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',       // par défaut vide sous XAMPP
  database: 'stepcaloriedb'
});

module.exports = pool.promise(); // pour utiliser async/await
