// Conexión a MySQL usando mysql2/promise (pool de conexiones)
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:               process.env.DB_HOST,
    user:               process.env.DB_USER,
    password:           process.env.DB_PASSWORD,
    database:           process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit:    10,
    timezone:           '+00:00',   // evita desfase de fechas
    decimalNumbers:     true        // devuelve DECIMAL como número JS, no string
});

module.exports = pool;
