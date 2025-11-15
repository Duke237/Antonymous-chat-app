const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/authMiddleware');

// post message
router.post('/', auth, async (req,res)=>{
  const { conversationId, content } = req.body;
  // check member
  const [mem] = await db.query('SELECT * FROM conversation_members WHERE conversation_id = ? AND user_id = ?', [conversationId, req.user.id]);
  if(!mem.length) return res.status(403).json({ error: 'Not a member' });
  const [r] = await db.query('INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)', [conversationId, req.user.id, content]);
  res.json({ id: r.insertId, conversationId, content });
});

module.exports = router;
