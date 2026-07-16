import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function Dashboard() {
    const { user, fetchUserData } = useContext(AuthContext);
    const [pockets, setPockets] = useState([]);
    const [newPocketName, setNewPocketName] = useState('');

    const loadDashboardData = async () => {
        await fetchUserData();
        const res = await axios.get('/pockets');
        setPockets(res.data.data);
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const handleCreatePocket = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/pockets', { name: newPocketName });
            setNewPocketName('');
            loadDashboardData();
        } catch (err) {
            alert('Gagal membuat pocket');
        }
    };

    const handleDeletePocket = async (id) => {
        const result = await Swal.fire({
            title: 'Delete this pocket?',
            text: 'The remaining balance will be automatically returned to your Main Account.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, Delete Pocket!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        Swal.fire({
            title: 'Deleting pocket...',
            text: 'Please wait, the system is transferring your remaining balance.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            await axios.delete(`/pockets/${id}`);

            await loadDashboardData();

            Swal.fire({
                icon: 'success',
                title: 'Pocket Deleted',
                text: 'The Pocket has been successfully deleted, and the balance has been refunded.',
                confirmButtonColor: '#2563eb',
                timer: 2500,
                timerProgressBar: true
            });

        } catch (err) {
            Swal.close();

            Swal.fire({
                icon: 'error',
                title: 'Failed to delete',
                text: err.response?.data?.message || 'A system error occurred while attempting to delete the pocket.',
                confirmButtonColor: '#ef4444'
            });
        }
    };

    return (
        <div>
            <div style={{
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                padding: '30px 40px',
                borderRadius: '16px',
                color: '#ffffff',
                marginBottom: '40px',
                boxShadow: '0 10px 20px -5px rgba(59, 130, 246, 0.3)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', fontSize: '10rem', color: 'rgba(255,255,255,0.05)', fontWeight: '800', userSelect: 'none' }}>POCKET</div>
                <p style={{ fontSize: '0.875rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Nomor Rekening Utama</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '20px', letterSpacing: '0.025em' }}>{user?.account_number || '---'}</h3>
                <p style={{ fontSize: '0.875rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Total Saldo Tersedia</p>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '700' }}>Rp {parseFloat(user?.balance || 0).toLocaleString('id-ID')}</h1>
            </div>

            {/* Form Tambah Pocket */}
            <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>Buat Pocket Baru</h4>
                <form onSubmit={handleCreatePocket} style={{ display: 'flex', gap: '12px' }}>
                    <input
                        type="text"
                        placeholder="Contoh: Tabungan Haji, Uang Kuliah, Dana Darurat"
                        value={newPocketName}
                        onChange={e => setNewPocketName(e.target.value)}
                        style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #d1d5db', flex: 1, outline: 'none', fontSize: '0.95rem' }}
                        required
                    />
                    <button type="submit" style={{ padding: '12px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', transition: 'background 0.2s' }}>+ Tambah</button>
                </form>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '40px 0 20px 0', color: '#111827' }}>Daftar Pocket Simpanan Anda</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
                {pockets.map(pocket => (
                    <div key={pocket.id} style={{
                        background: '#ffffff',
                        border: '1px solid #e5e7eb',
                        padding: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '160px',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        cursor: 'default'
                    }}>
                        <div>
                            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: '600', color: '#374151' }}>{pocket.name}</h4>
                            <h3 style={{ color: '#2563eb', margin: 0, fontSize: '1.4rem', fontWeight: '700' }}>Rp {parseFloat(pocket.balance).toLocaleString('id-ID')}</h3>
                        </div>
                        <button onClick={() => handleDeletePocket(pocket.id)} style={{
                            padding: '8px 12px',
                            background: '#fef2f2',
                            color: '#ef4444',
                            border: '1px solid #fee2e2',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            textAlign: 'center',
                            width: '100%',
                            marginTop: '20px',
                            transition: 'all 0.2s'
                        }}>Tutup Pocket</button>
                    </div>
                ))}
            </div>
            {pockets.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', background: '#f9fafb', borderRadius: '8px', border: '1px dashed #d1d5db', color: '#6b7280' }}>
                    Belum ada alokasi pocket simpanan saat ini.
                </div>
            )}
        </div>
    );
}
