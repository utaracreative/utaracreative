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
        <div className="admin-login-wrap" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #090a16 0%, #1a103c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ width: '100%', maxWidth: 440 }}>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{
                        fontFamily: 'Nunito',
                        fontWeight: 900,
                        fontSize: '1.6rem',
                        background: 'linear-gradient(135deg, #ff7a18, #8b5cf6)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: 6,
                    }}>⚡ UtaraCreative</div>
                    <p style={{ color: '#94a3b8', fontSize: '.9rem', fontWeight: 600 }}>Admin Control Panel</p>
                </div>

                <div className="form-card" style={{ background: '#ffffff', borderRadius: 24, padding: '36px 32px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h2 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.45rem', color: '#0f172a', marginBottom: 6 }}>Login Admin</h2>
                    <p style={{ color: '#64748b', fontSize: '.88rem', marginBottom: 24 }}>Masuk untuk kelola order, broadcast, dan pengaturan.</p>

                    {error && (
                        <div style={{ background: '#fef2f2', border: '1.5px solid rgba(239,68,68,.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#b91c1c', fontSize: '.88rem', fontWeight: 600 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#0f172a' }}>Email</label>
                            <input className="form-input" type="email" placeholder="admin@utaracreative.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label" style={{ color: '#0f172a' }}>Password</label>
                            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn-clay btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: 8 }} disabled={loading}>
                            {loading ? '⏳ Masuk...' : '🔐 Masuk ke Admin'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

