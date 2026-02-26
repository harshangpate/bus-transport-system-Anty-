import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AssignmentsPage() {
    const [assignments, setAssignments] = useState([]);
    const [students, setStudents] = useState([]);
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ studentId: '', busId: '', seatNumber: '' });

    const fetchData = async () => {
        try {
            const [aRes, sRes, bRes] = await Promise.all([api.get('/assignments'), api.get('/students?limit=200'), api.get('/buses')]);
            setAssignments(aRes.data.data);
            setStudents(sRes.data.data.filter(s => !s.busAssignment));
            setBuses(bRes.data.data);
        } catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            await api.post('/assignments', form); toast.success('Student assigned!'); setShowModal(false); fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    const handleRemove = async (id) => {
        if (!confirm('Remove this assignment?')) return;
        try { await api.delete(`/assignments/${id}`); toast.success('Assignment removed'); fetchData(); } catch { toast.error('Failed'); }
    };

    return (
        <Layout title="Seat Assignments">
            <div className="page-header"><h1 className="page-title">💺 Seat Assignments</h1><p className="page-subtitle">Assign students to buses and specific seats</p></div>
            <div className="card">
                <div className="flex-between mb-4">
                    <p className="text-muted">{assignments.length} assignments</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Assign Student</button>
                </div>
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Student</th><th>Bus</th><th>Seat No.</th><th>Assigned At</th><th>Actions</th></tr></thead>
                            <tbody>
                                {assignments.map(a => (
                                    <tr key={a.id}>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{a.student?.user?.name}</div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>{a.student?.studentCode}</div>
                                        </td>
                                        <td><span className="badge badge-info">{a.bus?.busNumber}</span></td>
                                        <td><span className="badge badge-primary">Seat {a.seatNumber}</span></td>
                                        <td className="text-muted">{new Date(a.assignedAt).toLocaleDateString()}</td>
                                        <td><button className="btn btn-danger btn-sm" onClick={() => handleRemove(a.id)}>Remove</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <div className="modal-header"><h2 className="modal-title">Assign Student to Bus</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                        <form onSubmit={handleAssign}>
                            <div className="form-group">
                                <label className="form-label">Student (unassigned) *</label>
                                <select className="form-input form-select" required value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
                                    <option value="">Select student</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.user?.name} • {s.rollNumber}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Bus *</label>
                                <select className="form-input form-select" required value={form.busId} onChange={e => setForm({ ...form, busId: e.target.value })}>
                                    <option value="">Select bus</option>
                                    {buses.map(b => <option key={b.id} value={b.id}>{b.busNumber} (Assigned: {b._count?.assignments}/{b.capacity})</option>)}
                                </select>
                            </div>
                            <div className="form-group"><label className="form-label">Seat Number *</label><input type="number" className="form-input" required min="1" value={form.seatNumber} onChange={e => setForm({ ...form, seatNumber: e.target.value })} placeholder="e.g. 12" /></div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">✓ Assign</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
