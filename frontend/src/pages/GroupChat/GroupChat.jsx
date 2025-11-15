import React, { useState } from 'react';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

export default function GroupChat(){
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');
  const nav = useNavigate();

  async function create(){
    const participant_public_ids = members.split(',').map(s=>s.trim()).filter(Boolean);
    const res = await api.post('/conversations', { participant_public_ids, type: 'group' });
    nav('/chat/' + res.data.conversationId);
  }

  return (
    <div style={{padding:20}}>
      <h2>Create Group</h2>
      <div><input placeholder="Group name (optional)" value={name} onChange={e=>setName(e.target.value)} /></div>
      <div><input placeholder="Members (USER-XXXX, comma separated)" value={members} onChange={e=>setMembers(e.target.value)} /></div>
      <button onClick={create}>Create Group (anonymous)</button>
    </div>
  );
}
