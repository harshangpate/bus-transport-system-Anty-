import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function StudentAttendance() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/students/profile').then(r => {
            const s = r.data.data;
            setStudent(s);
            return api.get(`/attendance/student/${s.id}`);
        }).then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
    }, []);

    if (loading) return <Layout title="My Attendance"><div className="loading-center"><div className="loading-spinner" /></div></Layout>;

    return (
        <Layout title="My Attendance">
            <div className="page-header"><h1 className="page-title">📋 My Attendance</h1></div>
            {data?.stats && (
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    {[
                        { label: 'Total Days', value: data.stats.total, icon: '📅', cls: 'stat-icon-primary' },
                        { label: 'Present', value: data.stats.present, icon: '✅', cls: 'stat-icon-success' },
                        { label: 'Absent', value: data.stats.absent, icon: '❌', cls: 'stat-icon-info' },
                        { label: 'Half Day', value: data.stats.halfDay, icon: '🌓', cls: 'stat-icon-warning' },
                    ].map(s => (
                        <div key={s.label} className="stat-card">
                            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                            <div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
                        </div>
                    ))}
                </div>
            )}
            <div className="card">
                <div className="card-header"><span className="card-title">Attendance History</span></div>
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Date</th><th>Morning Tap</th><th>Evening Tap</th><th>Status</th></tr></thead>
                        <tbody>
                            {data?.data?.length ? data.data.map(a => (
                                <tr key={a.id}>
                                    <td>{new Date(a.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'long', day: 'numeric' })}</td>
                                    <td>{a.morningTap ? <span style={{ color: '#10b981' }}>🌅 {new Date(a.morningTap).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span> : <span className="text-muted">—</span>}</td>
                                    <td>{a.eveningTap ? <span style={{ color: '#f59e0b' }}>🌆 {new Date(a.eveningTap).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span> : <span className="text-muted">—</span>}</td>
                                    <td><span className={`badge ${a.status === 'PRESENT' ? 'badge-success' : a.status === 'HALF_DAY' ? 'badge-warning' : 'badge-danger'}`}>{a.status.replace('_', ' ')}</span></td>
                                </tr>
                            )) : <tr><td colSpan={4}><div className="empty-state"><div className="empty-state-icon">📋</div><h3>No Records</h3></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
}
