import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Friends(){
  const [requests, setRequests] = useState({incoming:[], outgoing:[]});
  const [friends, setFriends] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(()=>{ load(); }, []);
  function load(){ api.get('/friends/requests').then(r=>setRequests(r.data)).catch(()=>{}); api.get('/friends').then(r=>setFriends(r.data)).catch(()=>{}); }
  async function sendRequest(){ await api.post('/friends/request', { receiver_public_id: search }); load(); setSearch(''); }
  async function respond(id, action){ await api.post('/friends/respond', { requestId: id, action }); load(); }
  return (
    <div style={{padding:20}}>
      <h2>Friends</h2>
      <div>
        <input placeholder="Enter USER-XXXX" value={search} onChange={e=>setSearch(e.target.value)} />
        <button onClick={sendRequest}>Send Request</button>
      </div>
      <h3>Incoming</h3>
      <ul>{requests.incoming.map(r=>(<li key={r.id}>{r.requester_public_id} <button onClick={()=>respond(r.id,'accept')}>Accept</button><button onClick={()=>respond(r.id,'reject')}>Reject</button></li>))}</ul>
      <h3>Outgoing</h3>
      <ul>{requests.outgoing.map(r=>(<li key={r.id}>{r.receiver_public_id}</li>))}</ul>
      <h3>Friends</h3>
      <ul>{friends.map((f,i)=>(<li key={i}>{f.public_id}</li>))}</ul>
    </div>
  );
}
