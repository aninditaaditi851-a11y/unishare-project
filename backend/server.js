
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());
console.log('Loading Chat Routes...');
const chatRoutes = require('./chatRoutes');
console.log('Chat Routes Loaded Successfully!');
app.use('/api/chat', chatRoutes);
// ================= NOTIFICATION HELPER =================

function addNotification(userId, type, title, message, link = null) {
    console.log('Creating notification for user:', userId);

    if (!userId) {
        console.log('Notification skipped: Missing user ID');
        return;
    }

    db.query(
        `INSERT INTO notifications
        (user_id, type, title, message, link, is_read)
        VALUES (?, ?, ?, ?, ?, 0)`,
        [Number(userId), type, title, message, link],
        (err, result) => {
            if (err) {
                console.log('Notification Error:', err);
            } else {
                console.log('Notification Created! ID:', result.insertId);
            }
        }
    );
}


// ================= REGISTER =================

app.post('/api/register', (req, res) => {
  const { name, email, password, department } = req.body;

  if (!name || !email || !password || !department) {
    return res.status(400).json({ error: 'Please fill all fields' });
  }

  db.query(
    'SELECT id FROM users WHERE email = ?',
    [email],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (results.length > 0) {
        return res.status(409).json({ error: 'Email already exists' });
      }

      db.query(
        'INSERT INTO users (name, email, password, department) VALUES (?, ?, ?, ?)',
        [name, email, password, department],
        (err, result) => {
          if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Registration failed' });
          }

          res.status(201).json({
            message: 'Registration successful',
            userId: result.insertId
          });
        }
      );
    }
  );
});

// ================= LOGIN =================

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  db.query(
    'SELECT * FROM users WHERE email = ? AND password = ?',
    [email, password],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (results.length === 0) {
        return res.status(401).json({
          error: 'Invalid email or password'
        });
      }

      const user = results[0];

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          department: user.department
        }
      });
    }
  );
});

// ================= GET ALL ITEMS =================

app.get('/api/items', (req, res) => {
  const sql = `
    SELECT items.*,
           users.name AS owner_name,
           users.department AS owner_department
    FROM items
    JOIN users ON items.user_id = users.id
    WHERE items.status = 'available'
    ORDER BY items.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Failed to fetch items' });
    }

    res.json(results);
  });
});

// ================= ADD ITEM =================

// ================= ADD ITEM =================
app.post
('/api/items', (req, res) => {
    const {
        user_id,
        title,
        category,
        course,
        condition,
        location,
        description,
        image,
        price
    } = req.body;

    const userId = Number(user_id);
    const itemPrice = Number(price || 0);

    if (
        !Number.isInteger(userId) ||
        userId <= 0 ||
        typeof title !== 'string' ||
        !title.trim() ||
        !Number.isFinite(itemPrice) ||
        itemPrice < 0
    ) {
        return res.status(400).json({
            error: 'Valid user ID, title and price are required'
        });
    }

    const sql = `
        INSERT INTO items
        (user_id, title, category, course, condition_status,
         location, description, image, price, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `;

    const values = [
        userId,
        title.trim(),
        category || 'Books',
        course || null,
        condition || 'Good',
        location || null,
        description || null,
        image || null,
        itemPrice
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Add item error:', err);
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: 'Item added successfully',
            itemId: result.insertId
        });
    });
});

  

   


app.get('/api/my-items/:userId', (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  db.query(
    'SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Failed to fetch your items' });
      }

      res.json(results);
    }
  );
});

// ================= DELETE ITEM =================

app.delete('/api/items/:itemId/:userId', (req, res) => {
  const itemId = Number(req.params.itemId);
  const userId = Number(req.params.userId);

  if (
    !Number.isInteger(itemId) || itemId <= 0 ||
    !Number.isInteger(userId) || userId <= 0
  ) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  db.query(
    'DELETE FROM items WHERE id = ? AND user_id = ?',
    [itemId, userId],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Failed to delete item' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          error: 'Item not found or not yours'
        });
      }

      res.json({ message: 'Item deleted successfully' });
    }
  );
});

// ================= SEND BORROW REQUEST =================

app.post('/api/requests', (req, res) => {
  const itemId = Number(req.body.item_id);
  const requesterId = Number(req.body.requester_id);

  if (
    !Number.isInteger(itemId) || itemId <= 0 ||
    !Number.isInteger(requesterId) || requesterId <= 0
  ) {
    return res.status(400).json({
      error: 'Invalid item or user ID'
    });
  }

db.query(
    `SELECT id, user_id, status, title FROM items WHERE id = ?`,
    [itemId],
    (err, items) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Database error' });
      }// ================= MY ITEMS =================

      if (items.length === 0 || items[0].status !== 'available') {
        return res.status(404).json({ error: 'Item is not available' });
      }

      if (Number(items[0].user_id) === requesterId) {
        return res.status(400).json({
          error: 'You cannot request your own item'
        });
      }

      db.query(
        `SELECT id FROM requests
         WHERE item_id = ? AND requester_id = ? AND status = 'pending'`,
        [itemId, requesterId],
        (err, existing) => {
          if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Database error' });
          }

          if (existing.length > 0) {
            return res.status(409).json({
              error: 'Request already sent'
            });
          }

          db.query(
            `INSERT INTO requests (item_id, requester_id, borrow_days, status)
VALUES (?, ?, ?, 'pending')`,
[itemId, requesterId, [3, 7, 14].includes(Number(req.body.borrow_days))
  ? Number(req.body.borrow_days)
  : 7],
            (err, result) => {
              if (err) {
                console.log(err);
                return res.status(500).json({
                  error: 'Failed to send request'
                });
              }
              addNotification(
  items[0].user_id,
  'borrow_request',
  'New Borrow Request',
  `Someone has requested your item: ${items[0].title}.`
);

              res.status(201).json({
                message: 'Request sent successfully',
                requestId: result.insertId
              });
            }
          );
        }
      );
    }
  );
});

// ================= MY REQUESTS =================


app.get('/api/my-requests/:userId', (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  const sql = `
    SELECT requests.id AS request_id,
           requests.item_id,
           requests.status AS request_status,
           requests.created_at AS request_date,
           items.*,
           users.name AS owner_name,
           payments.id AS payment_id,
           payments.status AS payment_status,
           payments.payment_method,
           payments.transaction_id
    FROM requests
    JOIN items ON requests.item_id = items.id
    JOIN users ON items.user_id = users.id
    LEFT JOIN payments ON payments.request_id = requests.id
    WHERE requests.requester_id = ?
    ORDER BY requests.created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        error: 'Failed to fetch requests'
      });
    }

    res.json(results);
  });
});


// ================= INCOMING REQUESTS =================

app.get('/api/incoming-requests/:userId', (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  const sql = `
    SELECT requests.id AS request_id,
           requests.item_id,
           requests.status AS request_status,
           requests.created_at AS request_date,
           items.title AS item_title,
           items.category,
           users.id AS requester_id,
           users.name AS requester_name,
           users.email AS requester_email,
           users.department AS requester_department
    FROM requests
    JOIN items ON requests.item_id = items.id
    JOIN users ON requests.requester_id = users.id
    WHERE items.user_id = ?
    ORDER BY requests.created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        error: 'Failed to fetch incoming requests'
      });
    }

    res.json(results);
  });
});

// ================= ACCEPT REQUEST =================

 
 // ================= ACCEPT REQUEST =================

app.put('/api/requests/:requestId/accept/:userId', (req, res) => {
  const requestId = Number(req.params.requestId);
  const userId = Number(req.params.userId);

  if (
    !Number.isInteger(requestId) || requestId <= 0 ||
    !Number.isInteger(userId) || userId <= 0
  ) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  db.beginTransaction((err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Transaction failed' });
    }

    const sql = `
      SELECT requests.id, requests.item_id,
             requests.requester_id, requests.status,
             items.user_id, items.title,
             items.status AS item_status
      FROM requests
      JOIN items ON requests.item_id = items.id
      WHERE requests.id = ? AND items.user_id = ?
      FOR UPDATE
    `;

    db.query(sql, [requestId, userId], (err, results) => {
      if (err || results.length === 0) {
        return db.rollback(() => {
          if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.status(404).json({ error: 'Request not found or not yours' });
        });
      }

      const request = results[0];

      if (request.status !== 'pending' || request.item_status !== 'available') {
        return db.rollback(() => {
          res.status(409).json({
            error: 'Request is no longer available for acceptance'
          });
        });
      }

      // Find other pending requesters before rejecting them
      db.query(
        `SELECT requester_id FROM requests
         WHERE item_id = ? AND id != ? AND status = 'pending'`,
        [request.item_id, requestId],
        (err, otherRequests) => {
          if (err) {
            return db.rollback(() => {
              console.log(err);
              res.status(500).json({ error: 'Failed to find other requests' });
            });
          }
db.query(
  `UPDATE requests
   SET status = 'accepted',
       due_date = DATE_ADD(NOW(), INTERVAL borrow_days DAY)
   WHERE id = ? AND status = 'pending'`,
  [requestId],
  (err) => {
          

              db.query(
                `UPDATE requests SET status = 'rejected'
                 WHERE item_id = ? AND id != ? AND status = 'pending'`,
                [request.item_id, requestId],
                (err) => {
                  if (err) {
                    return db.rollback(() => {
                      console.log(err);
                      res.status(500).json({ error: 'Failed to update other requests' });
                    });
                  }

                  db.query(
                    `UPDATE items SET status = 'borrowed'
                     WHERE id = ? AND user_id = ? AND status = 'available'`,
                    [request.item_id, userId],
                    (err, result) => {
                      if (err || result.affectedRows === 0) {
                        return db.rollback(() => {
                          if (err) console.log(err);
                          res.status(500).json({ error: 'Failed to update item status' });
                        });
                      }

                      db.commit((err) => {
                        if (err) {
                          return db.rollback(() => {
                            console.log(err);
                            res.status(500).json({ error: 'Failed to save request' });
                          });
                        }

                        // Notify accepted requester
                        addNotification(
                          request.requester_id,
                          'request_accepted',
                          'Request Accepted!',
                          `Your request for "${request.title}" has been accepted.`
                        );

                        // Notify other rejected requesters
                        otherRequests.forEach((other) => {
                          addNotification(
                            other.requester_id,
                            'request_rejected',
                            'Request Rejected',
                            `Your request for "${request.title}" was not accepted because another student got the item.`
                          );
                        });

                        res.json({ message: 'Request accepted successfully' });
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
});

// ================= REJECT REQUEST =================


// ================= REJECT REQUEST =================

app.put('/api/requests/:requestId/reject/:userId', (req, res) => {
    const requestId = Number(req.params.requestId);
    const userId = Number(req.params.userId);

    if (
        !Number.isInteger(requestId) || requestId <= 0 ||
        !Number.isInteger(userId) || userId <= 0
    ) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    const findSql = `
        SELECT requests.requester_id, items.title
        FROM requests
        JOIN items ON requests.item_id = items.id
        WHERE requests.id = ?
          AND items.user_id = ?
          AND requests.status = 'pending'
          AND items.status = 'available'
    `;

    db.query(findSql, [requestId, userId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(404).json({
                error: 'Request not found or already processed'
            });
        }

        const requesterId = results[0].requester_id;
        const itemTitle = results[0].title;

        const updateSql = `
            UPDATE requests
            JOIN items ON requests.item_id = items.id
            SET requests.status = 'rejected'
            WHERE requests.id = ?
              AND items.user_id = ?
              AND requests.status = 'pending'
              AND items.status = 'available'
        `;

        db.query(updateSql, [requestId, userId], (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({
                    error: 'Failed to reject request'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    error: 'Request not found or already processed'
                });
            }

            addNotification(
                requesterId,
                'request_rejected',
                'Request Rejected',
                `Your request for "${itemTitle}" has been rejected.`
            );

            res.json({
                message: 'Request rejected successfully'
            });
        });
    });
});


// ================= CANCEL REQUEST =================

app.delete('/api/requests/:requestId/:userId', (req, res) => {
  const requestId = Number(req.params.requestId);
  const userId = Number(req.params.userId);

  if (
    !Number.isInteger(requestId) || requestId <= 0 ||
    !Number.isInteger(userId) || userId <= 0
  ) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  db.query(
    `DELETE FROM requests
     WHERE id = ? AND requester_id = ? AND status = 'pending'`,
    [requestId, userId],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          error: 'Failed to cancel request'
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          error: 'Request not found'
        });
      }

      res.json({ message: 'Request cancelled successfully' });
    }
  );
});

// ================= HOME =================

app.get('/', (req, res) => {
  res.send('UniShare Backend is Running!');
});

// ================= START SERVER =================
// ================= NOTIFICATION SYSTEM =================

// Get all notifications of a user
app.get('/api/notifications/:userId', (req, res) => {
  console.log('ADD ITEM BODY:', req.body);
    const userId = Number(req.params.userId);

    const sql = `
        SELECT * FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error('Notification error:', err);
            return res.status(500).json({ message: 'Failed to load notifications' });
        }

        res.json(results);
    });
});

// Get unread notification count
app.get('/api/notifications/unread/:userId', (req, res) => {
    const userId = Number(req.params.userId);

    db.query(
        'SELECT COUNT(*) AS unreadCount FROM notifications WHERE user_id = ? AND is_read = 0',
        [userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to count notifications' });
            }

            res.json(results[0]);
        }
    );
});

// Mark one notification as read
app.put('/api/notifications/read/:notificationId/:userId', (req, res) => {
    const { notificationId, userId } = req.params;

    db.query(
        'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
        [notificationId, userId],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to update notification' });
            }

            res.json({ message: 'Notification marked as read' });
        }
    );
});

// Mark all notifications as read
app.put('/api/notifications/read-all/:userId', (req, res) => {
    const userId = Number(req.params.userId);

    db.query(
        'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
        [userId],
        (err) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to update notifications' });
            }

            res.json({ message: 'All notifications marked as read' });
        }
    );
});
// ================= PAYMENT SYSTEM =================

// Create or update payment details
app.post('/api/payments', (req, res) => {
    const {
        request_id,
        payer_id,
        payment_method,
        transaction_id
    } = req.body;

    if (!request_id || !payer_id ||
        !['cash', 'bkash', 'nagad'].includes(payment_method)) {
        return res.status(400).json({
            error: 'Invalid payment information'
        });
    }

    const sql = `
        SELECT r.id, r.requester_id, r.status,
               i.user_id, i.price
        FROM requests r
        JOIN items i ON r.item_id = i.id
        WHERE r.id = ?
    `;

    db.query(sql, [request_id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!rows.length) {
            return res.status(404).json({ error: 'Request not found' });
        }

        const request = rows[0];

        if (Number(request.requester_id) !== Number(payer_id)) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        if (request.status !== 'accepted') {
            return res.status(400).json({
                error: 'Request must be accepted first'
            });
        }

        const amount = Number(request.price || 0);
        const status = amount === 0 ? 'paid' : 'pending';

        const paymentSql = `
            INSERT INTO payments
            (request_id, payer_id, receiver_id, amount,
             payment_method, transaction_id, status,
             verified_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            payment_method = VALUES(payment_method),
            transaction_id = VALUES(transaction_id),
            status = IF(amount = 0, 'paid', 'pending')
        `;

        db.query(paymentSql, [
            request_id,
            payer_id,
            request.user_id,
            amount,
            payment_method,
            transaction_id || null,
            status,
            amount === 0 ? new Date() : null
        ], (paymentErr, result) => {
            if (paymentErr) {
                return res.status(500).json({ error: paymentErr.message });
            }

            res.json({
                message: amount === 0
                    ? 'Free item confirmed'
                    : 'Payment submitted for owner verification',
                amount,
                status
            });
        });
    });
});

// Owner verifies payment
app.put('/api/payments/:paymentId/verify/:ownerId', (req, res) => {
    const { paymentId, ownerId } = req.params;
    const { action } = req.body;

    if (!['paid', 'rejected'].includes(action)) {
        return res.status(400).json({ error: 'Invalid action' });
    }

    const sql = `
        UPDATE payments
        SET status = ?, verified_at = NOW()
        WHERE id = ? AND receiver_id = ? AND status = 'pending'
    `;

    db.query(sql, [action, paymentId, ownerId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        if (!result.affectedRows) {
            return res.status(404).json({
                error: 'Payment not found or already verified'
            });
        }

        res.json({ message: 'Payment ' + action + ' successfully' });
    });
});
app.listen(5000, () => {
  console.log('UniShare Backend running on port 5000');
});
