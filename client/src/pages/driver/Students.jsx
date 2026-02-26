import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function DriverStudents() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/drivers/profile').then(r => setProfile(r.data.data)).catch(console.error).finally(() => setLoading(false));
    }, []);

    const students = profile?.bus?.assignments || [];

    return (
        <Layout title="Student List">
            <div className="page-header"><h1 className="page-title">📋 My Bus Students</h1><p className="page-subtitle">All students assigned to your bus</p></div>
            <div className="card">
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Seat</th><th>Student</th><th>Phone</th><th>NFC Card</th><th>Card Status</th></tr></thead>
                            <tbody>
                                {students.sort((a, b) => a.seatNumber - b.seatNumber).map(a => (
                                    <tr key={a.id}>
                                        <td><span className="badge badge-primary">Seat {a.seatNumber}</span></td>
                                        <td><div style={{ fontWeight: 600 }}>{a.student?.user?.name}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>{a.student?.rollNumber}</div></td>
                                        <td>{a.student?.user?.phone || '—'}</td>
                                        <td><span style={{ fontFamily: 'monospace', fontSize: 13, color: '#818cf8' }}>{a.student?.nfcCard?.cardUid || 'No card'}</span></td>
                                        <td><span className={`badge ${a.student?.nfcCard?.isActive ? 'badge-success' : 'badge-danger'}`}>{a.student?.nfcCard ? (a.student.nfcCard.isActive ? 'Active' : 'Inactive') : 'No Card'}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
}
