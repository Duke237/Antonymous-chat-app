import React, { useEffect, useState, useRef, useContext } from 'react';
import { useParams } from 'react-router-dom';
import io from 'socket.io-client';
import { WS_BASE } from '../../config';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';

export default function ChatRoom(){
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [alias, setAlias] = useState('');
  const socketRef = useRef(null);
  const [text, setText] = useState('');

  useEffect(()=>{
    api.get('/conversations/'+id+'/messages').then(r=>setMessages(r.data)).catch(()=>{});
    const token = localStorage.getItem('token');
    const socket = io(WS_BASE, { auth: { token } });
    socketRef.current = socket;
    socket.emit('join-conversation', { conversationId: parseInt(id) });
    socket.on('joined', (p)=> setAlias(p.alias || 'Anon'));
    socket.on('new-message', (m)=> {
      if(m.conversationId.toString() === id.toString()) setMessages(prev=>[...prev, m]);
    });
    return ()=> socket.disconnect();
  }, [id]);

  function send(){
    if(!text) return;
    socketRef.current.emit('send-message', { conversationId: parseInt(id), content: text });
    setText('');
  }

  return (
    <div style={{padding:20}}>
      <h3>Chat — You are: {alias}</h3>
      <div style={{height:300,overflow:'auto',border:'1px solid #ddd',padding:10}}>
        {messages.map((m,i)=>(
          <div key={i}><b>{m.alias || 'Anon'}:</b> {m.content}</div>
        ))}
      </div>
      <div style={{marginTop:10}}>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Type..." />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}
