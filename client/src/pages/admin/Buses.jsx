import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function BusesPage() {
    const [buses, setBuses] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ busNumber: '', plateNumber: '', capacity: '', model: '', driverId: '' });
    const [saving, setSaving] = useState(false);

    const fetchBuses = async () => {
        try {
            const [busRes, drvRes] = await Promise.all([api.get('/buses'), api.get('/drivers')]);
            setBuses(busRes.data.data);
            setDrivers(drvRes.data.data);
        } catch { toast.error('Failed to load buses'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchBuses(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            await api.post('/buses', { ...form, capacity: parseInt(form.capacity), driverId: form.driverId || null });
            toast.success('Bus created!'); setShowModal(false); setForm({ busNumber: '', plateNumber: '', capacity: '', model: '', driverId: '' });
            fetchBuses();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to create bus'); }
        finally { setSaving(false); }
    };

    const deleteBus = async (id) => {
        if (!confirm('Delete this bus?')) return;
        try { await api.delete(`/buses/${id}`); toast.success('Bus deleted'); fetchBuses(); } catch { toast.error('Failed'); }
    };

    return (
        <Layout title="Bus Management">
            <div className="page-header">
                <h1 className="page-title">🚌 Buses</h1>
                <p className="page-subtitle">Manage your bus fleet and driver assignments</p>
            </div>
            <div className="card">
                <div className="flex-between mb-4">
                    <p className="text-muted">Total: {buses.length} buses</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Bus</button>
                </div>
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Bus No.</th><th>Plate</th><th>Capacity</th><th>Driver</th><th>Routes</th><th>Assigned Students</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                {buses.map(b => (
                                    <tr key={b.id}>
                                        <td><strong>{b.busNumber}</strong></td>
                                        <td>{b.plateNumber}</td>
                                        <td><span className="badge badge-info">{b._count?.assignments || 0}/{b.capacity}</span></td>
                                        <td>{b.driver?.user?.name || <span className="text-muted">Unassigned</span>}</td>
                                        <td>{b.routes?.map(r => <span key={r.routeId} className="badge badge-primary" style={{ marginRight: 4 }}>{r.route.name}</span>) || '—'}</td>
                                        <td>
                                            <div style={{ width: 100, background: '#334155', borderRadius: 4, height: 8 }}>
                                                <div style={{ width: `${Math.min(100, ((b._count?.assignments || 0) / b.capacity) * 100)}%`, background: '#6366f1', borderRadius: 4, height: '100%' }} />
                                            </div>
                                        </td>
                                        <td><span className={`badge ${b.isActive ? 'badge-success' : 'badge-danger'}`}>{b.isActive ? 'Active' : 'Inactive'}</span></td>
                                        <td><button className="btn btn-danger btn-sm" onClick={() => deleteBus(b.id)}>Delete</button></td>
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
                        <div className="modal-header"><h2 className="modal-title">Add New Bus</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group"><label className="form-label">Bus Number *</label><input className="form-input" required value={form.busNumber} onChange={e => setForm({ ...form, busNumber: e.target.value })} placeholder="BUS-001" /></div>
                            <div className="form-group"><label className="form-label">Plate Number *</label><input className="form-input" required value={form.plateNumber} onChange={e => setForm({ ...form, plateNumber: e.target.value })} placeholder="MH12CD5678" /></div>
                            <div className="form-group"><label className="form-label">Capacity *</label><input className="form-input" type="number" min="1" max="80" required value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} placeholder="40" /></div>
                            <div className="form-group"><label className="form-label">Model</label><input className="form-input" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="Tata Starbus" /></div>
                            <div className="form-group">
                                <label className="form-label">Assign Driver</label>
                                <select className="form-input form-select" value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })}>
                                    <option value="">Select driver (optional)</option>
                                    {drivers.map(d => <option key={d.id} value={d.id}>{d.user?.name} ({d.phone})</option>)}
                                </select>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : '✓ Create Bus'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
