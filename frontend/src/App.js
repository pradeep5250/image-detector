import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import AttackLogs from './pages/AttackLogs';
import Login from './components/Login';
import Register from './components/Register';

function App() {
  return (
    <div className="app-wrapper">
      <div className="scanline-overlay" aria-hidden="true" />
      <Router>
        <Navbar />
        <main className="page-content">
          <div className="page-container">
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/login"        element={<Login />} />
              <Route path="/register"     element={<Register />} />
              <Route path="/dashboard"    element={<Dashboard />} />
              <Route path="/admin"        element={<AdminPanel />} />
              <Route path="/attack-logs"  element={<AttackLogs />} />
            </Routes>
          </div>
        </main>
      </Router>
    </div>
  );
}

export default App;
