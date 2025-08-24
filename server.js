const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'grandinn_user',
    password: 'grandinn_user',
    database: 'grand_inn_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL');
    db.query('SET time_zone = "+05:30";', (err) => {
        if (err) console.error('Time zone set failed:', err);
        else console.log('Time zone set to IST');
    });
    db.query(`
        CREATE TABLE IF NOT EXISTS bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            check_in DATE NOT NULL,
            check_out DATE NOT NULL,
            room_type VARCHAR(50) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Table creation failed:', err);
        else console.log('Bookings table ready');
    });
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'owner' && password === 'ownerpass') {
        res.json({ success: true, token: 'dummy-token-123' });
    } else {
        res.status(401).json({ success: false });
    }
});

// Protected endpoint to get bookings
// app.get('/api/bookings', (req, res) => {
//     const token = req.headers.authorization?.split(' ')[1];
//     console.log('Received token:', token);
//     if (token !== 'dummy-token-123') {
//         return res.status(401).json({ success: false, message: 'Unauthorized' });
//     }
//     db.query('SELECT * FROM bookings', (err, results) => {
//         if (err) {
//             console.error('Database error:', err);
//             return res.status(500).json({ success: false, message: 'Database error' });
//         }
//         console.log('Bookings fetched:', results);
//         res.json({ success: true, bookings: results });
//     });
// });
// app.get('/api/bookings', (req, res) => {
//     const token = req.headers.authorization?.split(' ')[1];
//     console.log('Received token:', token);
//     if (token !== 'dummy-token-123') {
//         console.log('Unauthorized access attempt');
//         return res.status(401).json({ success: false, message: 'Unauthorized' });
//     }
//     db.query('SELECT id, name, email, DATE(check_in) AS check_in, DATE(check_out) AS check_out, room_type, CONVERT_TZ(created_at, "+00:00", "+05:30") AS created_at FROM bookings', (err, results) => {
//         if (err) {
//             console.error('Database error:', err);
//             return res.status(500).json({ success: false, message: 'Database error' });
//         }
//         console.log('Bookings fetched:', results);
//         res.json({ success: true, bookings: results });
//     });
// });
app.get('/api/bookings', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    console.log('Received token:', token);
    if (token !== 'dummy-token-123') {
        console.log('Unauthorized access attempt');
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    db.query('SELECT id, name, email, DATE(check_in) AS check_in, DATE(check_out) AS check_out, room_type, created_at FROM bookings', (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        console.log('Bookings fetched:', results);
        res.json({ success: true, bookings: results });
    });
});



// Existing booking endpoint
app.post('/api/book', (req, res) => {
    const { name, email, checkIn, checkOut, roomType } = req.body;
    const query = 'INSERT INTO bookings (name, email, check_in, check_out, room_type) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [name, email, checkIn, checkOut, roomType], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        res.json({ success: true, message: 'Booking recorded' });
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));