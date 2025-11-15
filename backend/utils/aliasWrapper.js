const { generateAlias } = require('./aliasGenerator');
const db = require('../config/db');

async function generateAliasWrapper(conversationId, userId){
  for(let i=0;i<10;i++){
    const alias = generateAlias();
    const [rows] = await db.query('SELECT id FROM conversation_aliases WHERE conversation_id = ? AND alias = ?', [conversationId, alias]);
    if(rows.length === 0) return alias;
  }
  return generateAlias() + userId;
}

module.exports = { generateAlias: generateAliasWrapper };
