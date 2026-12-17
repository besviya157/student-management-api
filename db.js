require("dotenv").config();
const mysql = require("mysql2/promise");

// Connection pool: reuses connections instead of opening a new one per request
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "student_db",
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
