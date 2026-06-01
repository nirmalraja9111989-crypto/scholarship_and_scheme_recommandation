import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* The website now starts on your new Home page */}
        <Route path="/" element={<Home />} />
        
        {/* The Auth page handles both Login and Register */}
        <Route path="/auth" element={<Auth />} />
        
        {/* The main dashboard where the AI engine lives */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}