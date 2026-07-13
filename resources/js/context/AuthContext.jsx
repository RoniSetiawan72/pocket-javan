import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [loading, setLoading] = useState(true);

    axios.defaults.baseURL = '/api/v1';

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchUserData();
        } else {
            setLoading(false);
        }
    }, [token]);

    const fetchUserData = async () => {
        try {
            const res = await axios.get('/me');
            setUser(res.data.user);
        } catch (err) {
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await axios.post('/login', { email, password });
        localStorage.setItem('token', res.data.access_token);
        setToken(res.data.access_token);
        setUser(res.data.user);
        return res.data;
    };

    const logout = async () => {
        if (token) {
            try { await axios.post('/logout'); } catch (e) {}
        }
        localStorage.removeItem('token');
        setToken('');
        setUser(null);
    };

    const register = async (name, email, password, password_confirmation, account_number) => {
        const res = await axios.post('/register', {
            name,
            email,
            password,
            password_confirmation,
            account_number: account_number || null
        });

        localStorage.setItem('token', res.data.access_token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`;

        setToken(res.data.access_token);
        setUser(res.data.user);
    }

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, fetchUserData, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
