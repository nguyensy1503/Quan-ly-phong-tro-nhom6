require("dotenv").config({ quiet: true });
const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true, // giữ ngày dạng YYYY-MM-DD
});

module.exports = pool.promise();