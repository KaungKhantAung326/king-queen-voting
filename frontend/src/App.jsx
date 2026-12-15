import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api from './api';
import AuthPage from './pages/AuthPage';
import VotingPage from './pages/VotingPage';
import AdminDashboard from './pages/AdminDashboard';
import ResetPassword from './pages/ResetPassword';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return setChecking(false);

    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (checking) return <div className="min-h-screen bg-[#070711]" />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route
          path="/"
          element={
            user ? <VotingPage user={user} onLogout={handleLogout} /> : <AuthPage onAuthSuccess={setUser} />
          }
        />
        <Route
          path="/admin"
          element={user?.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  );
}