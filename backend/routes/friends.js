const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/authMiddleware');

router.post('/request', auth, async (req,res)=>{
  const { receiver_public_id } = req.body;
  const [rows] = await db.query('SELECT id FROM users WHERE public_id = ?', [receiver_public_id]);
  if(!rows.length) return res.status(404).json({ error: 'User not found' });
  const receiverId = rows[0].id;
  // check existing
  const [exists] = await db.query('SELECT id FROM friend_requests WHERE requester_id = ? AND receiver_id = ? AND status = ?',[req.user.id, receiverId, 'pending']);
  if(exists.length) return res.status(400).json({ error: 'Request already pending' });
  await db.query('INSERT INTO friend_requests (requester_id, receiver_id) VALUES (?, ?)', [req.user.id, receiverId]);
  res.json({ ok: true });
});

router.get('/requests', auth, async (req,res)=>{
  const [incoming] = await db.query(
    `SELECT fr.id, u.public_id AS requester_public_id, u.avatar_index, fr.created_at
     FROM friend_requests fr JOIN users u ON fr.requester_id = u.id
     WHERE fr.receiver_id = ? AND fr.status = 'pending'`, [req.user.id]);
  const [outgoing] = await db.query(
    `SELECT fr.id, u.public_id AS receiver_public_id, u.avatar_index, fr.created_at
     FROM friend_requests fr JOIN users u ON fr.receiver_id = u.id
     WHERE fr.requester_id = ? AND fr.status = 'pending'`, [req.user.id]);
  res.json({ incoming, outgoing });
});

router.post('/respond', auth, async (req,res)=>{
  const { requestId, action } = req.body;
  const [rows] = await db.query('SELECT * FROM friend_requests WHERE id = ?', [requestId]);
  if(!rows.length) return res.status(404).json({ error: 'Request not found' });
  const reqRow = rows[0];
  if(reqRow.receiver_id !== req.user.id) return res.status(403).json({ error: 'Not allowed' });
  if(action === 'accept') {
    await db.query('UPDATE friend_requests SET status = ? WHERE id = ?', ['accepted', requestId]);
    // insert friends pair
    await db.query('INSERT INTO friends (user_a, user_b) VALUES (?, ?)', [reqRow.requester_id, reqRow.receiver_id]);
    return res.json({ ok: true });
  } else {
    await db.query('UPDATE friend_requests SET status = ? WHERE id = ?', ['rejected', requestId]);
    return res.json({ ok: true });
  }
});

router.get('/', auth, async (req,res)=>{
  const [rows] = await db.query(
    `SELECT u.public_id, u.avatar_index FROM users u JOIN friends f
     ON (f.user_a = ? AND f.user_b = u.id) OR (f.user_b = ? AND f.user_a = u.id)`, [req.user.id, req.user.id]);
  res.json(rows);
});

module.exports = router;
