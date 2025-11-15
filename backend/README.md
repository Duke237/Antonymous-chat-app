# Backend - Antonymous Chat App

## Setup
1. Copy `.env.example` to `.env` and fill database credentials and JWT_SECRET.
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev` (nodemon)

## Endpoints (overview)
- POST /api/auth/register { email, password, avatar_index }
- POST /api/auth/login { email, password }
- POST /api/friends/request { receiver_public_id } (auth)
- GET  /api/friends/requests (auth)
- POST /api/friends/respond { requestId, action } (auth)
- POST /api/conversations { participant_public_ids: [], type } (auth)
- POST /api/conversations/:id/join (auth)
- GET  /api/conversations (auth)
- GET  /api/conversations/:id/messages (auth)
- POST /api/messages { conversationId, content } (auth)

Sockets: connect with `io(url, { auth: { token } })`
Events: join-conversation, send-message, new-message

