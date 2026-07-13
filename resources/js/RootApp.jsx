import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './views/Login';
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
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)',
            borderBottom: '1px solid #e5e7eb'
        }}>
            <div style={{ fontWeight: '700', fontSize: '1.2rem', color: '#1e40af', marginRight: '20px' }}>
                Pocket<span style={{ color: '#3b82f6' }}>Bank</span>
            </div>
            <Link to="/" style={{ color: '#4b5563', textDecoration: 'none', fontWeight: '500', fontSize: '0.95rem' }}>Dashboard</Link>
            <Link to="/transfer" style={{ color: '#4b5563', textDecoration: 'none', fontWeight: '500', fontSize: '0.95rem' }}>Transaksi & Transfer</Link>
            <button onClick={logout} style={{
                marginLeft: 'auto',
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.875rem',
                transition: 'all 0.2s'
            }}>Logout</button>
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
                        <Route path="/login" element={<Login />} />
                        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/transfer" element={<ProtectedRoute><Transfer /></ProtectedRoute>} />
                    </Routes>
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}
