import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        Swal.fire({
            title: 'Credential Verification...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading(); }
        });

        try {
            await login(email, password);
            Swal.close();
            navigate('/dashboard');
        } catch (err) {
            Swal.close();

            Swal.fire({
                icon: 'error',
                title: 'Login Gagal',
                text: err.response?.data?.message || 'Incorrect email or password. Please check your account details.',
                confirmButtonColor: '#2563eb'
            });
        }
    };

    return (
        <div style={{
            maxWidth: '420px',
            margin: '80px auto',
            padding: '40px',
            background: '#ffffff',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
            borderRadius: '16px',
            border: '1px solid #f3f4f6'
        }}>
            <h3 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>Selamat Datang</h3>
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.875rem', marginBottom: '32px' }}>Silakan masuk ke akun perbankan Anda</p>

            {error && <p style={{ color: '#ef4444', background: '#fef2f2', padding: '10px', borderRadius: '6px', fontSize: '0.875rem', marginBottom: '20px', textAlign: 'center', border: '1px solid #fee2e2' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Email Address</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none', fontSize: '0.95rem' }} placeholder="nama@email.com" required />
                </div>
                <div style={{ marginBottom: '28px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none', fontSize: '0.95rem' }} placeholder="••••••••" required />
                </div>
                <button type="submit" style={{ width: '100%', padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', transition: 'background 0.2s' }}>Sign In</button>
            </form>
        </div>
    );
}
