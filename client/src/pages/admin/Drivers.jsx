import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function DriversPage() {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', licenseNumber: '', experience: '' });

    useEffect(() => {
        api.get('/drivers').then(r => setDrivers(r.data.data)).catch(() => toast.error('Failed')).finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/drivers', form); toast.success('Driver created!'); setShowModal(false);
            const r = await api.get('/drivers'); setDrivers(r.data.data);
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    return (
        <Layout title="Drivers">
            <div className="page-header"><h1 className="page-title">🚘 Drivers</h1><p className="page-subtitle">Manage bus drivers and their assignments</p></div>
            <div className="card">
                <div className="flex-between mb-4">
                    <p className="text-muted">{drivers.length} drivers</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Driver</button>
                </div>
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Name</th><th>License</th><th>Phone</th><th>Experience</th><th>Assigned Bus</th><th>Status</th></tr></thead>
                            <tbody>
                                {drivers.map(d => (
                                    <tr key={d.id}>
                                        <td><div style={{ fontWeight: 600 }}>{d.user?.name}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>{d.user?.email}</div></td>
                                        <td><span style={{ fontFamily: 'monospace' }}>{d.licenseNumber}</span></td>
                                        <td>{d.phone}</td>
                                        <td>{d.experience ? `${d.experience} yrs` : '—'}</td>
                                        <td>{d.bus ? <span className="badge badge-info">{d.bus.busNumber}</span> : <span className="badge badge-warning">Unassigned</span>}</td>
                                        <td><span className={`badge ${d.user?.isActive ? 'badge-success' : 'badge-danger'}`}>{d.user?.isActive ? 'Active' : 'Inactive'}</span></td>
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
                        <div className="modal-header"><h2 className="modal-title">Add Driver</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                        <form onSubmit={handleSubmit}>
                            <div className="grid-2">
                                <div className="form-group"><label className="form-label">Name *</label><input className="form-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                                <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                                <div className="form-group"><label className="form-label">License No. *</label><input className="form-input" required value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} /></div>
                                <div className="form-group"><label className="form-label">Experience (years)</label><input className="form-input" type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} /></div>
                                <div className="form-group"><label className="form-label">Password</label><input className="form-input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Default: Driver@123" /></div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">✓ Create Driver</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
