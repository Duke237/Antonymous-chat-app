import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login/Login';
import Register from '../pages/Register/Register';
import ChatList from '../pages/ChatList/ChatList';
import ChatRoom from '../pages/ChatRoom/ChatRoom';
import Friends from '../pages/Friends/Friends';
import GroupChat from '../pages/GroupChat/GroupChat';
import { AuthContext } from '../context/AuthContext';

function Protected({ children }){
  const { user } = useContext(AuthContext);
  if(!user) return <Navigate to="/login" />;
  return children;
}

export default function AppRouter(){
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Protected><ChatList /></Protected>} />
        <Route path="/chat/:id" element={<Protected><ChatRoom /></Protected>} />
        <Route path="/friends" element={<Protected><Friends /></Protected>} />
        <Route path="/groups" element={<Protected><GroupChat /></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}
