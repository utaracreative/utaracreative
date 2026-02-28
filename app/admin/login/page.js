'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            router.push('/admin/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ width: '100%', maxWidth: 420 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div className="logo" style={{ fontSize: '1.5rem', display: 'block', marginBottom: 6 }}>⚡ UtaraCreative</div>
                    <p style={{ color: 'var(--muted)', fontSize: '.9rem' }}>Admin Panel</p>
                </div>

                <div className="form-card">
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.4rem', marginBottom: 6 }}>Login Admin</h2>
                    <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginBottom: 24 }}>Masuk untuk kelola order dan pengaturan.</p>

                    {error && (
                        <div style={{ background: '#ffeaea', border: '1.5px solid rgba(255,107,107,.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 16, color: '#9b2020', fontSize: '.88rem', fontWeight: 600 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input className="form-input" type="email" placeholder="admin@utaracreative.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                        </div>
                        <button type="submit" className="btn-clay btn-primary" style={{ width: '100%' }} disabled={loading}>
                            {loading ? '⏳ Masuk...' : '🔐 Masuk ke Admin'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
