const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // আপনার MySQL এর পাসওয়ার্ড (না থাকলে ফাঁকা রাখুন)
    database: 'unishare_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL Database successfully!');
});

module.exports = db;