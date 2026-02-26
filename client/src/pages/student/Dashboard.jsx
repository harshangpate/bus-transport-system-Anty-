import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/students/profile').then(r => setProfile(r.data.data)).catch(console.error).finally(() => setLoading(false));
    }, []);

    if (loading) return <Layout title="My Dashboard"><div className="loading-center"><div className="loading-spinner" /></div></Layout>;

    const bus = profile?.busAssignment?.bus;
    const nfc = profile?.nfcCard;
    const todayAttendance = profile?.attendance?.[0];

    return (
        <Layout title="My Dashboard">
            <div className="page-header">
                <h1 className="page-title">👋 Welcome, {user?.name?.split(' ')[0]}!</h1>
                <p className="page-subtitle">Your transport dashboard for today</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon stat-icon-primary">🚌</div>
                    <div><div className="stat-label">My Bus</div><div className="stat-value" style={{ fontSize: 20 }}>{bus?.busNumber || 'Not Assigned'}</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-icon-success">💺</div>
                    <div><div className="stat-label">My Seat</div><div className="stat-value" style={{ fontSize: 20 }}>Seat {profile?.busAssignment?.seatNumber || '—'}</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-icon-warning">🪪</div>
                    <div><div className="stat-label">NFC Card</div><div className="stat-value" style={{ fontSize: 16, fontFamily: 'monospace' }}>{nfc?.cardUid || 'No Card'}</div></div>
                </div>
                <div className="stat-card">
                    <div className={`stat-icon ${todayAttendance?.morningTap ? 'stat-icon-success' : 'stat-icon-info'}`}>📋</div>
                    <div><div className="stat-label">Today Status</div><div className="stat-value" style={{ fontSize: 18, color: todayAttendance?.morningTap ? '#10b981' : '#f59e0b' }}>{todayAttendance?.morningTap ? '✅ Boarded' : '⏳ Not Yet'}</div></div>
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <div className="card-header"><span className="card-title">🚌 Bus & Route Details</span></div>
                    {bus ? (
                        <div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {[
                                    { label: 'Bus Number', value: bus.busNumber },
                                    { label: 'Driver', value: bus.driver?.user?.name || 'Not assigned' },
                                    { label: 'Driver Phone', value: bus.driver?.phone || '—' },
                                    { label: 'Route', value: bus.routes?.[0]?.route?.name || '—' },
                                    { label: 'Departure', value: bus.routes?.[0]?.route?.departureTime || '—' },
                                ].map(item => (
                                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                        <span className="text-muted">{item.label}</span>
                                        <span style={{ fontWeight: 600 }}>{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : <div className="empty-state"><div className="empty-state-icon">🚌</div><h3>Not Assigned Yet</h3><p>Contact admin to get assigned to a bus</p></div>}
                </div>

                <div className="card">
                    <div className="card-header"><span className="card-title">📋 Recent Attendance</span></div>
                    {profile?.attendance?.length ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {profile.attendance.slice(0, 7).map(a => (
                                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--dark-surface)', borderRadius: 10 }}>
                                    <span style={{ fontSize: 13, color: '#94a3b8' }}>{new Date(a.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        {a.morningTap && <span className="badge badge-success">🌅 {new Date(a.morningTap).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                        {a.eveningTap && <span className="badge badge-warning">🌆 {new Date(a.eveningTap).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                        {!a.morningTap && !a.eveningTap && <span className="badge badge-danger">Absent</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No Records</h3><p>Your attendance will appear here</p></div>}
                </div>
            </div>
        </Layout>
    );
}
