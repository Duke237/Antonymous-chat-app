require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { initSockets } = require('./sockets');
const authRoutes = require('./routes/auth');
const friendsRoutes = require('./routes/friends');
const convRoutes = require('./routes/conversations');
const msgRoutes = require('./routes/messages');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/conversations', convRoutes);
app.use('/api/messages', msgRoutes);

const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });
initSockets(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log('Server listening on', PORT));
