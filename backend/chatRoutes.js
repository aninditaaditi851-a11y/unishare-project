
const express = require('express');
const router = express.Router();
const db = require('./db');

console.log('CHAT ROUTES LOADED');

// ================= CHAT REQUEST LOGGER =================

router.use((req, res, next) => {
    console.log('CHAT REQUEST RECEIVED:', req.method, req.originalUrl);
    next();
});

// ================= CREATE CONVERSATION =================

router.post('/conversations/:requestId/:userId', (req, res) => {
    const requestId = Number(req.params.requestId);
    const userId = Number(req.params.userId);

    if (!requestId || !userId) {
        return res.status(400).json({ message: 'Invalid ID' });
    }

    const sql = `
        SELECT requests.id, requests.requester_id,
               requests.status, items.user_id AS owner_id
        FROM requests
        JOIN items ON requests.item_id = items.id
        WHERE requests.id = ?
    `;

    db.query(sql, [requestId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Request not found' });
        }

        const request = results[0];
        const requesterId = Number(request.requester_id);
        const ownerId = Number(request.owner_id);

        if (userId !== requesterId && userId !== ownerId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (!['pending', 'accepted'].includes(request.status)) {
            return res.status(400).json({ message: 'Chat unavailable' });
        }

        db.query(
            'SELECT id FROM conversations WHERE request_id = ?',
            [requestId],
            (err, conversations) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({ message: 'Database error' });
                }

                const addMembers = (conversationId) => {
                    db.query(
                        `INSERT IGNORE INTO conversation_members
                        (conversation_id, user_id)
                        VALUES (?, ?), (?, ?)`,
                        [conversationId, requesterId, conversationId, ownerId],
                        (err) => {
                            if (err) {
                                console.log(err);
                                return res.status(500).json({ message: 'Member error' });
                            }

                            res.json({
                                message: 'Chat is ready',
                                conversationId
                            });
                        }
                    );
                };

                if (conversations.length > 0) {
                    return addMembers(conversations[0].id);
                }

                db.query(
                    `INSERT INTO conversations (type, created_by, request_id)
                    VALUES ('private', ?, ?)`,
                    [userId, requestId],
                    (err, result) => {
                        if (err) {
                            console.log(err);
                            return res.status(500).json({ message: 'Chat creation failed' });
                        }

                        addMembers(result.insertId);
                    }
                );
            }
        );
    });
});

// ================= TEST CHAT ROUTE =================

router.get('/test', (req, res) => {
    res.send('CHAT ROUTE WORKS');
});

// ================= EXPORT =================
// ================= SEND MESSAGE =================

router.post('/messages', (req, res) => {
    const { conversationId, senderId, message } = req.body;

    if (!conversationId || !senderId || !message || !message.trim()) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    const sql = `
        SELECT id FROM conversation_members
        WHERE conversation_id = ? AND user_id = ?
    `;

    db.query(sql, [conversationId, senderId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        db.query(
            'INSERT INTO messages (conversation_id, sender_id, message) VALUES (?, ?, ?)',
            [conversationId, senderId, message.trim()],
            (err, result) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({ message: 'Message sending failed' });
                }

                res.json({
                    message: 'Message sent successfully',
                    messageId: result.insertId
                });
            }
        );
    });
});
// ================= GET MESSAGES =================

router.get('/messages/:conversationId/:userId', (req, res) => {
    const conversationId = Number(req.params.conversationId);
    const userId = Number(req.params.userId);

    if (!conversationId || !userId) {
        return res.status(400).json({ message: 'Invalid ID' });
    }

    const sql = `
        SELECT id FROM conversation_members
        WHERE conversation_id = ? AND user_id = ?
    `;

    db.query(sql, [conversationId, userId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const messageSql = `
            SELECT id, sender_id, message, is_read, created_at
            FROM messages
            WHERE conversation_id = ?
            ORDER BY created_at ASC, id ASC
        `;

        db.query(messageSql, [conversationId], (err, messages) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ message: 'Could not load messages' });
            }

            res.json(messages);
        });
    });
});


module.exports = router;
