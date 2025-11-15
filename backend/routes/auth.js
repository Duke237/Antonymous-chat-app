const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// helper to generate public id
function makePublicId(id){
  return 'USER-' + (1000 + id);
}

router.post('/register', async (req,res)=>{
  const { email, password, avatar_index } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'Missing fields' });
  const [rows] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if(rows.length) return res.status(400).json({ error: 'Email exists' });
  const hash = await bcrypt.hash(password, 10);
  const [result] = await db.query('INSERT INTO users (public_id, email, password_hash, avatar_index) VALUES (?, ?, ?, ?)', ['TEMP', email, hash, avatar_index || 1]);
  const id = result.insertId;
  const publicId = makePublicId(id);
  await db.query('UPDATE users SET public_id = ? WHERE id = ?', [publicId, id]);
  const token = jwt.sign({ id, publicId }, process.env.JWT_SECRET);
  res.json({ token, user: { id, publicId, avatar_index } });
});

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'Missing fields' });
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if(!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, publicId: user.public_id }, process.env.JWT_SECRET);
  res.json({ token, user: { id: user.id, publicId: user.public_id, avatar_index: user.avatar_index } });
});

module.exports = router;
