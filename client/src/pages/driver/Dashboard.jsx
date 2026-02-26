import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function DriverDashboard() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/drivers/profile').then(r => setProfile(r.data.data)).catch(console.error).finally(() => setLoading(false));
    }, []);

    if (loading) return <Layout title="Driver Dashboard"><div className="loading-center"><div className="loading-spinner" /></div></Layout>;

    const bus = profile?.bus;
    const students = bus?.assignments || [];
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <Layout title="Driver Dashboard">
            <div className="page-header">
                <h1 className="page-title">🚘 {profile?.user?.name}</h1>
                <p className="page-subtitle">{today}</p>
            </div>
            <div className="stats-grid">
                <div className="stat-card"><div className="stat-icon stat-icon-primary">🚌</div><div><div className="stat-label">My Bus</div><div className="stat-value" style={{ fontSize: 20 }}>{bus?.busNumber || '—'}</div></div></div>
                <div className="stat-card"><div className="stat-icon stat-icon-success">💺</div><div><div className="stat-label">Assigned Students</div><div className="stat-value">{students.length}</div></div></div>
                <div className="stat-card"><div className="stat-icon stat-icon-warning">🗺️</div><div><div className="stat-label">Route</div><div className="stat-value" style={{ fontSize: 14 }}>{bus?.routes?.[0]?.route?.name || 'Not Set'}</div></div></div>
                <div className="stat-card"><div className="stat-icon stat-icon-info">🕐</div><div><div className="stat-label">Departure</div><div className="stat-value" style={{ fontSize: 20 }}>{bus?.routes?.[0]?.route?.departureTime || '—'}</div></div></div>
            </div>
            <div className="card">
                <div className="card-header"><span className="card-title">👥 Today's Student List</span><span className="badge badge-info">{students.length} students</span></div>
                {students.length ? (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Seat</th><th>Name</th><th>NFC Card</th><th>Phone</th></tr></thead>
                            <tbody>
                                {students.sort((a, b) => a.seatNumber - b.seatNumber).map(a => (
                                    <tr key={a.id}>
                                        <td><span className="badge badge-primary">Seat {a.seatNumber}</span></td>
                                        <td><div style={{ fontWeight: 600 }}>{a.student?.user?.name}</div></td>
                                        <td><span style={{ fontFamily: 'monospace', color: '#818cf8' }}>{a.student?.nfcCard?.cardUid || 'No card'}</span></td>
                                        <td className="text-muted">{a.student?.user?.phone}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <div className="empty-state"><div className="empty-state-icon">👥</div><h3>No Students Assigned</h3></div>}
            </div>
        </Layout>
    );
}
