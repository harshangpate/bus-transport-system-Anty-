import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [utilization, setUtilization] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, utilRes] = await Promise.all([
                    api.get('/reports/dashboard'),
                    api.get('/reports/bus-utilization'),
                ]);
                setStats(statsRes.data.data);
                setUtilization(utilRes.data.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <Layout title="Dashboard">
            <div className="loading-center"><div className="loading-spinner" /></div>
        </Layout>
    );

    const attendancePieData = stats ? [
        { name: 'Present', value: stats.todayAttendance.present },
        { name: 'Absent', value: stats.todayAttendance.absent },
        { name: 'Not Recorded', value: stats.todayAttendance.notRecorded },
    ] : [];

    return (
        <Layout title="Dashboard">
            {/* Stats Grid */}
            <div className="stats-grid">
                {[
                    { label: 'Total Students', value: stats?.totalStudents || 0, icon: '🎓', cls: 'stat-icon-primary' },
                    { label: 'Active Buses', value: stats?.totalBuses || 0, icon: '🚌', cls: 'stat-icon-success' },
                    { label: 'Routes', value: stats?.totalRoutes || 0, icon: '🗺️', cls: 'stat-icon-warning' },
                    { label: 'Drivers', value: stats?.totalDrivers || 0, icon: '🚘', cls: 'stat-icon-info' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                        <div>
                            <div className="stat-label">{s.label}</div>
                            <div className="stat-value">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid-2" style={{ marginBottom: 24 }}>
                {/* Attendance summary */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">📋 Today's Attendance</span>
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>
                            {new Date().toLocaleDateString('en-IN')}
                        </span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                        {[
                            { label: 'Present', value: stats?.todayAttendance.present, color: '#10b981' },
                            { label: 'Absent', value: stats?.todayAttendance.absent, color: '#ef4444' },
                            { label: 'Not Yet', value: stats?.todayAttendance.notRecorded, color: '#f59e0b' },
                        ].map(a => (
                            <div key={a.label} style={{ flex: 1, background: 'var(--dark-surface)', borderRadius: 12, padding: '16px 12px', textAlign: 'center', border: `1px solid ${a.color}33` }}>
                                <div style={{ fontSize: 26, fontWeight: 800, color: a.color }}>{a.value}</div>
                                <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600, marginTop: 4 }}>{a.label}</div>
                            </div>
                        ))}
                    </div>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie data={attendancePieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                                {attendancePieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                            </Pie>
                            <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Bus Utilization */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">🚌 Bus Utilization</span>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={utilization} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="busNumber" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                            <Bar dataKey="assigned" name="Assigned" fill="#6366f1" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="available" name="Available" fill="#334155" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Tap Logs */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">🪪 Recent NFC Taps</span>
                </div>
                {stats?.recentTaps?.length ? (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Bus</th>
                                    <th>Direction</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentTaps.map(tap => (
                                    <tr key={tap.id}>
                                        <td>{tap.student?.user?.name || '—'}</td>
                                        <td><span className="badge badge-info">{tap.bus?.busNumber}</span></td>
                                        <td>
                                            <span className={`badge ${tap.direction === 'IN' ? 'badge-success' : 'badge-warning'}`}>
                                                {tap.direction === 'IN' ? '↑ Morning' : '↓ Evening'}
                                            </span>
                                        </td>
                                        <td className="text-muted">{new Date(tap.tapTime).toLocaleTimeString('en-IN')}</td>
                                        <td>
                                            <span className={`badge ${tap.isValid ? 'badge-success' : 'badge-danger'}`}>
                                                {tap.isValid ? '✓ Valid' : '✗ Invalid'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">🪪</div>
                        <h3>No Tap Logs Yet</h3>
                        <p>NFC taps will appear here in real-time</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}
