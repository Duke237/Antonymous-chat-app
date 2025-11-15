import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Link, useNavigate } from 'react-router-dom';

export default function ChatList(){
  const [convs, setConvs] = useState([]);
  const nav = useNavigate();
  useEffect(()=>{ api.get('/conversations').then(r=>setConvs(r.data)).catch(()=>{}); }, []);
  return (
    <div style={{padding:20}}>
      <h2>Chats</h2>
      <div><Link to="/friends">Friends</Link> | <Link to="/groups">Groups</Link></div>
      <button onClick={()=>nav('/groups')}>Create Group</button>
      <ul>
        {convs.map(c=>(
          <li key={c.id}><Link to={'/chat/'+c.id}>Conversation {c.id} - {c.last_message || 'no messages'}</Link></li>
        ))}
      </ul>
    </div>
  );
}
