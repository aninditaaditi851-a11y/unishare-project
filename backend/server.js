const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(cors());

// Root API test
app.get('/', (req, res) => {
    res.send('UniShare Backend Server is running successfully!');
});

// Get all items API
app.get('/api/items', (req, res) => {
    const query = 'SELECT items.*, users.name as owner_name, users.department FROM items JOIN users ON items.user_id = users.id';
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Add a new item API
app.post('/api/items', (req, res) => {
    const { user_id, title, category, description } = req.body;
    
    // Validation
    if (!user_id || !title || !category) {
        return res.status(400).json({ error: 'Please provide user_id, title, and category.' });
    }

    const query = 'INSERT INTO items (user_id, title, category, description) VALUES (?, ?, ?, ?)';
    db.query(query, [user_id, title, category, description], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ 
            message: 'Item added successfully!', 
            itemId: result.insertId 
        });
    });
});

// Start Server (সবসময় শেষে থাকবে)
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});