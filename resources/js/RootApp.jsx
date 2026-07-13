import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './views/Login';
import Register from './views/Register';
import Dashboard from './views/Dashboard';
import Transfer from './views/Transfer';

function NavigationBar() {
    const { token, logout } = useContext(AuthContext);

    if (!token) return null;

    return (
        <nav style={{
            padding: '16px 40px',
            background: '#ffffff',
            display: 'flex',
            gap: '30px',
            alignItems: 'center',
            marginBottom: '40px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            borderBottom: '1px solid #e5e7eb'
        }}>
            <div style={{ fontWeight: '700', fontSize: '1.2rem', color: '#1e40af', marginRight: '20px' }}>
                Pocket<span style={{ color: '#3b82f6' }}>Bank</span>
            </div>

            <Link to="/dashboard" style={{ color: '#4b5563', textDecoration: 'none', fontWeight: '500' }}>Dashboard</Link>
            <Link to="/transfer" style={{ color: '#4b5563', textDecoration: 'none', fontWeight: '500' }}>Transaksi & Transfer</Link>
            <button onClick={logout} style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Logout</button>
        </nav>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <NavigationBar />
                <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 40px 40px 40px' }}>
                    <Routes>
                        <Route path="/" element={<Register />} />
                        <Route path="/login" element={<Login />} />

                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/transfer" element={<ProtectedRoute><Transfer /></ProtectedRoute>} />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}
