import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState('');

    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setGeneralError('');

        if (password !== passwordConfirmation) {
            Swal.fire({
                icon: 'error',
                title: 'Password Does Not Match',
                text: 'Ensure the password confirmation field is filled in correctly.',
                confirmButtonColor: '#2563eb'
            });
            return;
        }

        Swal.fire({
            title: 'Processing Registration...',
            text: 'Please wait a moment, the system is preparing your account.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            await register(name, email, password, passwordConfirmation, accountNumber);
            Swal.fire({
                icon: 'success',
                title: 'Account Successfully Opened!',
                text: 'Welcome to Pocket Bank. Your account is ready to use.',
                confirmButtonColor: '#2563eb',
                timer: 3000,
                timerProgressBar: true
            }).then(() => {
                navigate('/dashboard');
            });
        } catch (err) {
            Swal.close();

            if (err.response && err.response.status === 422) {
                setErrors(err.response.data.errors);

                Swal.fire({
                    icon: 'warning',
                    title: 'Registration Failed',
                    text: 'Double check the data you entered.',
                    confirmButtonColor: '#2563eb'
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Sistem Sibuk',
                    text: 'An error occurred during registration. Please try again.',
                    confirmButtonColor: '#ef4444'
                });
            }
        }
    };

    return (
        <div style={{ maxWidth: '450px', margin: '60px auto', padding: '30px', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', backgroundColor: '#fff' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '24px', fontSize: '22px', fontWeight: 'bold', color: '#1f2937' }}>Daftar Rekening Baru</h3>

            {generalError && <p style={{ color: '#ef4444', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '6px', fontSize: '14px', marginBottom: '16px' }}>{generalError}</p>}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>Nama Lengkap</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} required />
                    {errors.name && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.name[0]}</span>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>Email Address</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} required />
                    {errors.email && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.email[0]}</span>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '14px' }}>Nomor Rekening Kustom (Opsional)</label>
                    <small style={{ display: 'block', color: '#6b7280', marginBottom: '6px', fontSize: '12px' }}>Biarkan kosong jika ingin dibuatkan sistem otomatis</small>
                    <input
                        type="text"
                        placeholder="Contoh: 889210293"
                        value={accountNumber}
                        onChange={e => setAccountNumber(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }}
                    />
                    {errors.account_number && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.account_number[0]}</span>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} required />
                    {errors.password && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.password[0]}</span>}
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>Konfirmasi Password</label>
                    <input type="password" value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} required />
                </div>

                <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '6px', cursor: 'pointer', transition: 'background 0.2s' }}>
                    Buka Rekening Sekarang
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#4b5563' }}>
                Sudah punya akun? <Link to="/login" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: '500' }}>Login di sini</Link>
            </p>
        </div>
    );
}
