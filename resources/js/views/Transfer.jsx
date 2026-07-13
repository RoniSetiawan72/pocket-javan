import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function Transfer() {
    const { user, fetchUserData } = useContext(AuthContext);
    const [pockets, setPockets] = useState([]);
    const [menu, setMenu] = useState('external');
    const [amount, setAmount] = useState('');
    const [targetAccount, setTargetAccount] = useState('');
    const [fromPocketId, setFromPocketId] = useState('');
    const [toPocketId, setToPocketId] = useState('');

    useEffect(() => {
        axios.get('/pockets').then(res => setPockets(res.data.data));
    }, [menu]);

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        const confirmResult = await Swal.fire({
            title: 'Are you sure?',
            text: `You are about to make a transaction of Rp ${parseFloat(amount).toLocaleString('id-ID')}`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, proceed.!',
            cancelButtonText: 'Cancel'
        });

        if (!confirmResult.isConfirmed) return;

        Swal.fire({
            title: 'Processing Transactions...',
            text: 'Please wait, the system is verifying your funds.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            if (menu === 'topup') {
                await axios.post('/transactions/topup', { amount });

                Swal.fire({
                    icon: 'success',
                    title: 'Transaction Successful!',
                    text: 'The funds have been successfully processed in real-time.',
                    confirmButtonColor: '#2563eb',
                    timer: 3000,
                    timerProgressBar: true
                });
            } else if (menu === 'deposit') {
                await axios.post('/transactions/pocket-deposit', { pocket_id: toPocketId, amount });

                Swal.fire({
                    icon: 'success',
                    title: 'Transaction Successful!',
                    text: 'Successfully allocated funds to the pocket.',
                    confirmButtonColor: '#2563eb',
                    timer: 3000,
                    timerProgressBar: true
                });
            } else if (menu === 'pocket') {
                await axios.post('/transactions/pocket-transfer', { from_pocket_id: fromPocketId, to_pocket_id: toPocketId, amount });

                Swal.fire({
                    icon: 'success',
                    title: 'Transaction Successful!',
                    text: 'Internal Pocket transfer successful.',
                    confirmButtonColor: '#2563eb',
                    timer: 3000,
                    timerProgressBar: true
                });
            } else if (menu === 'external') {
                await axios.post('/transactions/transfer-external', { target_account: targetAccount, amount });

                Swal.fire({
                    icon: 'success',
                    title: 'Transaction Successful!',
                    text: 'Transfer to the destination account successful!',
                    confirmButtonColor: '#2563eb',
                    timer: 3000,
                    timerProgressBar: true
                });
            }
            setAmount('');
            setTargetAccount('');
            fetchUserData();
        } catch (err) {
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Transaksi Gagal',
                text: err.response?.data?.message || 'A system error occurred while processing the transaction.',
                confirmButtonColor: '#ef4444'
            });
        }
    };

    const getMenuLabel = () => {
        if(menu === 'topup') return 'Top Up Saldo';
        if(menu === 'deposit') return 'Isi Dana Pocket';
        if(menu === 'pocket') return 'Transfer Antar Pocket';
        return 'Transfer Rekening Lain';
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: '#111827' }}>Menu Transaksi Keuangan</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '30px' }}>
                {['topup', 'deposit', 'pocket', 'external'].map((item) => {
                    const isActive = menu === item;
                    const labels = { topup: 'Top Up', deposit: 'Isi Pocket', pocket: 'Antar Pocket', external: 'Transfer Bank' };
                    return (
                        <button key={item} onClick={() => setMenu(item)} style={{
                            padding: '12px',
                            background: isActive ? '#2563eb' : '#ffffff',
                            color: isActive ? '#ffffff' : '#4b5563',
                            border: isActive ? '1px solid #2563eb' : '1px solid #e5e7eb',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            boxShadow: isActive ? '0 4px 6px -1px rgba(37, 99, 235, 0.2)' : 'none',
                            transition: 'all 0.2s'
                        }}>{labels[item]}</button>
                    )
                })}
            </div>

            <form onSubmit={handleFormSubmit} style={{
                background: '#ffffff',
                padding: '32px',
                borderRadius: '16px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)'
            }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '24px', color: '#111827', borderBottom: '2px solid #f3f4f6', paddingBottom: '12px' }}>
                    {getMenuLabel()}
                </h3>

                {menu === 'external' && (
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Nomor Rekening Target</label>
                        <input type="text" value={targetAccount} onChange={e => setTargetAccount(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} placeholder="Masukkan no. rekening tujuan" required />
                    </div>
                )}

                {menu === 'pocket' && (
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Dari Pocket Asal</label>
                        <select value={fromPocketId} onChange={e => setFromPocketId(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', outline: 'none' }} required>
                            <option value="">-- Pilih Asal Pocket --</option>
                            {pockets.map(p => <option key={p.id} value={p.id}>{p.name} (Rp {parseFloat(p.balance).toLocaleString('id-ID')})</option>)}
                        </select>
                    </div>
                )}

                {(menu === 'pocket' || menu === 'deposit') && (
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Ke Pocket Tujuan</label>
                        <select value={toPocketId} onChange={e => setToPocketId(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', outline: 'none' }} required>
                            <option value="">-- Pilih Tujuan Pocket --</option>
                            {pockets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                )}

                <div style={{ marginBottom: '32px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Nominal Jumlah Uang (Rp)</label>
                    <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none' }} placeholder="Contoh: 50000" min="0.01" required />
                </div>

                <button type="submit" style={{ width: '100%', padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' }}>Proses Transaksi</button>
            </form>
        </div>
    );
}
