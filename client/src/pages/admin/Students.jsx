import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const emptyForm = { name: '', email: '', password: '', phone: '', rollNumber: '', address: '', parentName: '', parentPhone: '', parentEmail: '', year: '', branch: '' };

export default function StudentsPage() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const fetchStudents = async () => {
        try {
            const res = await api.get(`/students?search=${search}`);
            setStudents(res.data.data);
        } catch (e) { toast.error('Failed to load students'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchStudents(); }, [search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/students', form);
            toast.success('Student created successfully!');
            setShowModal(false); setForm(emptyForm);
            fetchStudents();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to create student'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this student?')) return;
        try {
            await api.delete(`/students/${id}`);
            toast.success('Student deleted'); fetchStudents();
        } catch { toast.error('Failed to delete'); }
    };

    return (
        <Layout title="Students Management">
            <div className="page-header">
                <h1 className="page-title">🎓 Students</h1>
                <p className="page-subtitle">Manage all registered students and their bus assignments</p>
            </div>

            <div className="card">
                <div className="flex-between mb-4">
                    <div className="search-bar">
                        <span>🔍</span>
                        <input placeholder="Search by name, code, roll..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Student</button>
                </div>

                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr>
                                <th>Student Code</th><th>Name</th><th>Roll No.</th>
                                <th>Year/Branch</th><th>Bus</th><th>NFC Card</th><th>Status</th><th>Actions</th>
                            </tr></thead>
                            <tbody>
                                {students.length ? students.map(s => (
                                    <tr key={s.id}>
                                        <td><span className="badge badge-primary">{s.studentCode}</span></td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{s.user.name}</div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>{s.user.email}</div>
                                        </td>
                                        <td>{s.rollNumber}</td>
                                        <td>{s.year} • {s.branch}</td>
                                        <td>
                                            {s.busAssignment ? (
                                                <span className="badge badge-info">
                                                    {s.busAssignment.bus?.busNumber} - Seat {s.busAssignment.seatNumber}
                                                </span>
                                            ) : <span className="badge badge-warning">Unassigned</span>}
                                        </td>
                                        <td>
                                            {s.nfcCard ? (
                                                <span className={`badge ${s.nfcCard.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                    {s.nfcCard.isActive ? '🪪 Active' : '🚫 Inactive'}
                                                </span>
                                            ) : <span className="badge badge-warning">No Card</span>}
                                        </td>
                                        <td>
                                            <span className={`badge ${s.user.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                {s.user.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">🎓</div><h3>No Students Found</h3><p>Add your first student to get started</p></div></td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Student Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal modal-lg">
                        <div className="modal-header">
                            <h2 className="modal-title">Add New Student</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="grid-2">
                                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Student name" /></div>
                                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="student@email.com" /></div>
                                <div className="form-group"><label className="form-label">Password</label><input className="form-input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Default: Student@123" /></div>
                                <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="10-digit phone" /></div>
                                <div className="form-group"><label className="form-label">Roll Number *</label><input className="form-input" required value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} placeholder="CS2024001" /></div>
                                <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Home address / bus stop" /></div>
                                <div className="form-group">
                                    <label className="form-label">Year</label>
                                    <select className="form-input form-select" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                                        <option value="">Select year</option>
                                        {['1st', '2nd', '3rd', '4th'].map(y => <option key={y} value={y}>{y} Year</option>)}
                                    </select>
                                </div>
                                <div className="form-group"><label className="form-label">Branch</label><input className="form-input" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} placeholder="CSE, ECE, ME..." /></div>
                            </div>
                            <hr className="divider" />
                            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 12 }}>👨‍👩‍👧 Parent / Guardian Info (optional)</p>
                            <div className="grid-2">
                                <div className="form-group"><label className="form-label">Parent Name</label><input className="form-input" value={form.parentName} onChange={e => setForm({ ...form, parentName: e.target.value })} placeholder="Parent name" /></div>
                                <div className="form-group"><label className="form-label">Parent Phone</label><input className="form-input" value={form.parentPhone} onChange={e => setForm({ ...form, parentPhone: e.target.value })} placeholder="Parent phone" /></div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : '✓ Create Student'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
