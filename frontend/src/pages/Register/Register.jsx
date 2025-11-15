import React, { useState, useContext } from 'react';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const avatars = Array.from({length:12}).map((_,i)=>`/avatars/${i+1}.png`);

export default function Register(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [avatar,setAvatar]=useState(1);
  const { login } = useContext(AuthContext);
  const nav = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', { email, password, avatar_index: avatar });
      login(res.data.token, res.data.user);
      nav('/');
    } catch(err){ alert(err.response?.data?.error || 'Register failed'); }
  }

  return (
    <div style={{padding:20}}>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <div><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
        <div>
          <p>Select avatar</p>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            {avatars.map((src, idx)=>(
              <img key={idx} src={src} alt="" width={60} style={{border: avatar===idx+1 ? '3px solid blue' : '1px solid #ccc'}} onClick={()=>setAvatar(idx+1)} />
            ))}
          </div>
        </div>
        <button type="submit">Create account</button>
      </form>
      <p>Or <Link to="/login">Login</Link></p>
    </div>
  );
}
