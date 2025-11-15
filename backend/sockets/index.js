const jwt = require('jsonwebtoken');
const db = require('../config/db');
const aliasWrapper = require('../utils/aliasWrapper');

const userSockets = new Map();

function addUserSocket(userId, socketId){
  const s = userSockets.get(userId) || new Set();
  s.add(socketId);
  userSockets.set(userId, s);
}
function removeUserSocket(userId, socketId){
  const s = userSockets.get(userId);
  if(!s) return;
  s.delete(socketId);
  if(s.size === 0) userSockets.delete(userId);
}

function initSockets(io){
  io.on('connection', async (socket) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    let user = null;
    if(token){
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        user = payload;
        addUserSocket(user.id, socket.id);
        io.emit('user-online', { publicId: user.publicId });
      } catch(e){}
    }

    socket.on('join-conversation', async ({ conversationId })=>{
      socket.join('conv_' + conversationId);
      if(user){
        const [rows] = await db.query('SELECT alias FROM conversation_aliases WHERE conversation_id = ? AND user_id = ?', [conversationId, user.id]);
        if(rows.length === 0){
          const alias = await aliasWrapper.generateAlias(conversationId, user.id);
          await db.query('INSERT INTO conversation_aliases (conversation_id, user_id, alias) VALUES (?, ?, ?)', [conversationId, user.id, alias]);
        }
        const [aliasRow] = await db.query('SELECT alias FROM conversation_aliases WHERE conversation_id = ? AND user_id = ?', [conversationId, user.id]);
        socket.emit('joined', { conversationId, alias: aliasRow[0].alias });
      }
    });

    socket.on('send-message', async ({ conversationId, content })=>{
      if(!user) return;
      const [mem] = await db.query('SELECT * FROM conversation_members WHERE conversation_id = ? AND user_id = ?', [conversationId, user.id]);
      if(!mem.length) return;
      const [r] = await db.query('INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)', [conversationId, user.id, content]);
      const [aliasRow] = await db.query('SELECT alias FROM conversation_aliases WHERE conversation_id = ? AND user_id = ?', [conversationId, user.id]);
      const alias = aliasRow.length ? aliasRow[0].alias : 'Anon';
      const payload = { id: r.insertId, conversationId, content, alias, created_at: new Date() };
      io.to('conv_' + conversationId).emit('new-message', payload);
    });

    socket.on('disconnect', ()=>{
      if(user) removeUserSocket(user.id, socket.id);
    });
  });
}

module.exports = { initSockets };
