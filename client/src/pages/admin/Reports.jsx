import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function ReportsPage() {
    const [utilization, setUtilization] = useState([]);
    const [attendanceReport, setAttendanceReport] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [uRes, aRes] = await Promise.all([api.get('/reports/bus-utilization'), api.get('/reports/attendance')]);
                setUtilization(uRes.data.data);
                // Group attendance data by date for chart
                const byDate = {};
                aRes.data.data.forEach(r => {
                    const d = new Date(r.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
                    if (!byDate[d]) byDate[d] = { date: d, PRESENT: 0, ABSENT: 0 };
                    byDate[d][r.status] = r._count?.status || 0;
                });
                setAttendanceReport(Object.values(byDate));
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        fetchData();
    }, []);

    if (loading) return <Layout title="Reports"><div className="loading-center"><div className="loading-spinner" /></div></Layout>;

    return (
        <Layout title="Reports & Analytics">
            <div className="page-header"><h1 className="page-title">📈 Reports</h1><p className="page-subtitle">Analytics and insights for the transport system</p></div>
            <div className="grid-2" style={{ marginBottom: 24 }}>
                <div className="card">
                    <div className="card-header"><span className="card-title">🚌 Bus Utilization</span></div>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={utilization}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="busNumber" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                            <Bar dataKey="assigned" name="Assigned" fill="#6366f1" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="available" name="Available" fill="#334155" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                    <table style={{ width: '100%', marginTop: 16 }}>
                        <thead><tr><th style={{ textAlign: 'left', color: '#94a3b8', fontSize: 11, padding: '8px 0' }}>BUS</th><th style={{ textAlign: 'right', color: '#94a3b8', fontSize: 11 }}>ASSIGNED</th><th style={{ textAlign: 'right', color: '#94a3b8', fontSize: 11 }}>CAPACITY</th><th style={{ textAlign: 'right', color: '#94a3b8', fontSize: 11 }}>FILL %</th></tr></thead>
                        <tbody>
                            {utilization.map(b => (
                                <tr key={b.busNumber}>
                                    <td style={{ padding: '8px 0', fontWeight: 600 }}>{b.busNumber}</td>
                                    <td style={{ textAlign: 'right', color: '#6366f1' }}>{b.assigned}</td>
                                    <td style={{ textAlign: 'right', color: '#94a3b8' }}>{b.capacity}</td>
                                    <td style={{ textAlign: 'right' }}><span className={`badge ${b.utilization > 80 ? 'badge-danger' : b.utilization > 50 ? 'badge-warning' : 'badge-success'}`}>{b.utilization}%</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="card">
                    <div className="card-header"><span className="card-title">📋 Attendance Trend (This Month)</span></div>
                    {attendanceReport.length ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={attendanceReport}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                                <Line type="monotone" dataKey="PRESENT" name="Present" stroke="#10b981" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="ABSENT" name="Absent" stroke="#ef4444" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : <div className="empty-state"><div className="empty-state-icon">📊</div><h3>No Data</h3><p>Attendance data will appear here</p></div>}
                </div>
            </div>
        </Layout>
    );
}
