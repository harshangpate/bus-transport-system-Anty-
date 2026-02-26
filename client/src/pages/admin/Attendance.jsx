import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AttendancePage() {
    const [attendance, setAttendance] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [attRes, sumRes] = await Promise.all([
                    api.get(`/attendance/daily?date=${selectedDate}`),
                    api.get('/attendance/summary'),
                ]);
                setAttendance(attRes.data.data);
                setSummary(sumRes.data.data);
            } catch { toast.error('Failed to load attendance'); }
            finally { setLoading(false); }
        };
        fetchData();
    }, [selectedDate]);

    const getStatusInfo = (a) => {
        if (!a.morningTap && !a.eveningTap) return { label: 'Absent', cls: 'badge-danger' };
        if (a.morningTap && a.eveningTap) return { label: 'Full Day', cls: 'badge-success' };
        return { label: 'Half Day', cls: 'badge-warning' };
    };

    return (
        <Layout title="Attendance">
            <div className="page-header">
                <h1 className="page-title">📋 Attendance</h1>
                <p className="page-subtitle">Track daily student boarding attendance via NFC</p>
            </div>
            {summary && (
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    {[
                        { label: 'Total Students', value: summary.totalStudents, icon: '🎓', cls: 'stat-icon-primary' },
                        { label: 'Present Today', value: summary.present, icon: '✅', cls: 'stat-icon-success' },
                        { label: 'Absent', value: summary.absent, icon: '❌', cls: 'stat-icon-info' },
                        { label: 'Not Yet Recorded', value: summary.notRecorded, icon: '⏳', cls: 'stat-icon-warning' },
                    ].map(s => (
                        <div key={s.label} className="stat-card">
                            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                            <div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
                        </div>
                    ))}
                </div>
            )}
            <div className="card">
                <div className="flex-between mb-4">
                    <span className="card-title">Daily Attendance Log</span>
                    <input type="date" className="form-input" style={{ width: 'auto' }} value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                </div>
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Student</th><th>Bus</th><th>Morning Tap</th><th>Evening Tap</th><th>Status</th></tr></thead>
                            <tbody>
                                {attendance.length ? attendance.map(a => {
                                    const info = getStatusInfo(a);
                                    return (
                                        <tr key={a.id}>
                                            <td>
                                                <div style={{ fontWeight: 600 }}>{a.student?.user?.name}</div>
                                                <div style={{ fontSize: 12, color: '#94a3b8' }}>{a.student?.studentCode}</div>
                                            </td>
                                            <td>{a.student?.busAssignment?.bus?.busNumber || '—'}</td>
                                            <td>{a.morningTap ? <span style={{ color: '#10b981' }}>🌅 {new Date(a.morningTap).toLocaleTimeString()}</span> : <span className="text-muted">—</span>}</td>
                                            <td>{a.eveningTap ? <span style={{ color: '#f59e0b' }}>🌆 {new Date(a.eveningTap).toLocaleTimeString()}</span> : <span className="text-muted">—</span>}</td>
                                            <td><span className={`badge ${info.cls}`}>{info.label}</span></td>
                                        </tr>
                                    );
                                }) : (
                                    <tr><td colSpan={5}><div className="empty-state"><div className="empty-state-icon">📋</div><h3>No Records</h3><p>No attendance recorded for this date</p></div></td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
}
