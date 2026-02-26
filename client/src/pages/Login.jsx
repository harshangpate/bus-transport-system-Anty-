import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(email, password);
            toast.success(`Welcome back, ${user.name}!`);
            if (user.role === 'ADMIN') navigate('/admin/dashboard');
            else if (user.role === 'DRIVER') navigate('/driver/dashboard');
            else navigate('/student/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed. Check credentials.');
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (role) => {
        const creds = {
            ADMIN: { email: 'admin@bustransport.com', password: 'Admin@123' },
            DRIVER: { email: 'driver1@bustransport.com', password: 'Driver@123' },
            STUDENT: { email: 'harsh@student.com', password: 'Student@123' },
        };
        setEmail(creds[role].email);
        setPassword(creds[role].password);
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--dark)' }}>
            {/* Left Panel */}
            <div style={{
                flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                padding: '40px', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
                position: 'relative', overflow: 'hidden',
            }}>
                {/* Decorative circles */}
                <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'rgba(99,102,241,0.08)', top: -100, left: -100 }} />
                <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(14,165,233,0.06)', bottom: -50, right: -50 }} />

                <div style={{ zIndex: 1, textAlign: 'center', maxWidth: 420 }}>
                    <div style={{ width: 80, height: 80, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 24px', boxShadow: '0 20px 40px rgba(99,102,241,0.4)' }}>
                        🚌
                    </div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', marginBottom: 12, letterSpacing: '-1px' }}>
                        Bus Transport<br />
                        <span style={{ background: 'linear-gradient(135deg, #818cf8, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Management System
                        </span>
                    </h1>
                    <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.7 }}>
                        Smart NFC-powered campus bus system with real-time tracking, attendance management, and intelligent seat assignment.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 40 }}>
                        {[
                            { icon: '🪪', label: 'NFC Cards' },
                            { icon: '📊', label: 'Analytics' },
                            { icon: '🗺️', label: 'Live Tracking' },
                        ].map(f => (
                            <div key={f.label} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '16px 12px', textAlign: 'center' }}>
                                <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
                                <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>{f.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div style={{ width: 460, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px', background: 'var(--dark-card)', borderLeft: '1px solid var(--border)' }}>
                <div style={{ marginBottom: 32 }}>
                    <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Sign In</h2>
                    <p style={{ color: '#94a3b8', fontSize: 14 }}>Enter your credentials to access the system</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email" className="form-input"
                            placeholder="you@example.com"
                            value={email} onChange={e => setEmail(e.target.value)}
                            required autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPass ? 'text' : 'password'}
                                className="form-input" placeholder="••••••••"
                                value={password} onChange={e => setPassword(e.target.value)}
                                required
                                style={{ paddingRight: 44 }}
                            />
                            <button type="button" onClick={() => setShowPass(!showPass)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 16 }}>
                                {showPass ? '🙈' : '👁️'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
                        {loading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</> : '🔐 Sign In'}
                    </button>
                </form>

                <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
                    <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Quick Demo Login</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                        {[
                            { role: 'ADMIN', label: 'Admin', color: '#6366f1', icon: '🛡️' },
                            { role: 'DRIVER', label: 'Driver', color: '#10b981', icon: '🚘' },
                            { role: 'STUDENT', label: 'Student', color: '#f59e0b', icon: '🎓' },
                        ].map(d => (
                            <button key={d.role} type="button" onClick={() => fillDemo(d.role)}
                                style={{ padding: '10px 8px', background: 'var(--dark-surface)', border: `1px solid ${d.color}33`, borderRadius: 10, color: d.color, fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}
                                onMouseOver={e => e.currentTarget.style.background = `${d.color}20`}
                                onMouseOut={e => e.currentTarget.style.background = 'var(--dark-surface)'}
                            >
                                <div style={{ fontSize: 18, marginBottom: 4 }}>{d.icon}</div>
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
