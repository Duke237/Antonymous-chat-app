const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/authMiddleware');
const aliasWrapper = require('../utils/aliasWrapper');

// create a conversation (private with friend or group)
router.post('/', auth, async (req,res)=>{
  const { participant_public_ids, type } = req.body;
  const t = type === 'group' ? 'group' : 'private';
  // create conversation
  const [convRes] = await db.query('INSERT INTO conversations (type) VALUES (?)', [t]);
  const convId = convRes.insertId;
  // translate public ids to user ids
  const participantIds = [];
  for(const pub of participant_public_ids || []) {
    const [u] = await db.query('SELECT id FROM users WHERE public_id = ?', [pub]);
    if(u.length) participantIds.push(u[0].id);
  }
  // ensure requesting user included
  if(!participantIds.includes(req.user.id)) participantIds.push(req.user.id);
  // add members and aliases
  for(const uid of participantIds){
    await db.query('INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)', [convId, uid]);
    const alias = await aliasWrapper.generateAlias(convId, uid);
    await db.query('INSERT INTO conversation_aliases (conversation_id, user_id, alias) VALUES (?, ?, ?)', [convId, uid, alias]);
  }
  res.json({ conversationId: convId });
});

// join existing conversation
router.post('/:id/join', auth, async (req,res)=>{
  const convId = req.params.id;
  const [exists] = await db.query('SELECT * FROM conversation_members WHERE conversation_id = ? AND user_id = ?', [convId, req.user.id]);
  if(exists.length) return res.json({ ok: true });
  await db.query('INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)', [convId, req.user.id]);
  const alias = await aliasWrapper.generateAlias(convId, req.user.id);
  await db.query('INSERT INTO conversation_aliases (conversation_id, user_id, alias) VALUES (?, ?, ?)', [convId, req.user.id, alias]);
  res.json({ ok: true });
});

// list user's conversations (return last message preview + aliases)
router.get('/', auth, async (req,res)=>{
  const [convs] = await db.query(
    `SELECT c.id, c.type,
      (SELECT m.content FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
      (SELECT m.created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_at
     FROM conversations c
     JOIN conversation_members cm ON cm.conversation_id = c.id
     WHERE cm.user_id = ? ORDER BY last_at DESC`, [req.user.id]);
  res.json(convs);
});

// get messages for a conversation (return alias + content)
router.get('/:id/messages', auth, async (req,res)=>{
  const convId = req.params.id;
  // ensure member
  const [mem] = await db.query('SELECT * FROM conversation_members WHERE conversation_id = ? AND user_id = ?', [convId, req.user.id]);
  if(!mem.length) return res.status(403).json({ error: 'Not a member' });
  const [msgs] = await db.query(
    `SELECT m.id, m.content, m.created_at, ca.alias
     FROM messages m
     JOIN conversation_aliases ca ON ca.conversation_id = m.conversation_id AND ca.user_id = m.sender_id
     WHERE m.conversation_id = ? ORDER BY m.created_at ASC`, [convId]);
  res.json(msgs);
});

module.exports = router;
