import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function RoutesPage() {
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', startPoint: '', endPoint: '', shift: 'MORNING', departureTime: '07:00' });

    useEffect(() => {
        api.get('/routes').then(r => setRoutes(r.data.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/routes', { ...form, stops: [] });
            toast.success('Route created!'); setShowModal(false);
            const r = await api.get('/routes'); setRoutes(r.data.data);
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    return (
        <Layout title="Routes">
            <div className="page-header"><h1 className="page-title">🗺️ Routes</h1><p className="page-subtitle">Manage bus routes and stops</p></div>
            <div className="card">
                <div className="flex-between mb-4">
                    <p className="text-muted">{routes.length} routes</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Route</button>
                </div>
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Name</th><th>Start</th><th>End</th><th>Shift</th><th>Departure</th><th>Buses</th><th>Status</th></tr></thead>
                            <tbody>
                                {routes.map(r => (
                                    <tr key={r.id}>
                                        <td><strong>{r.name}</strong></td>
                                        <td>{r.startPoint}</td>
                                        <td>{r.endPoint}</td>
                                        <td><span className={`badge ${r.shift === 'MORNING' ? 'badge-warning' : 'badge-info'}`}>{r.shift}</span></td>
                                        <td>{r.departureTime}</td>
                                        <td>{r.buses?.map(b => <span key={b.busId} className="badge badge-primary" style={{ marginRight: 4 }}>{b.bus?.busNumber}</span>)}</td>
                                        <td><span className={`badge ${r.isActive ? 'badge-success' : 'badge-danger'}`}>{r.isActive ? 'Active' : 'Inactive'}</span></td>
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
                        <div className="modal-header"><h2 className="modal-title">Add Route</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group"><label className="form-label">Route Name *</label><input className="form-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="City Center to College" /></div>
                            <div className="form-group"><label className="form-label">Start Point *</label><input className="form-input" required value={form.startPoint} onChange={e => setForm({ ...form, startPoint: e.target.value })} /></div>
                            <div className="form-group"><label className="form-label">End Point *</label><input className="form-input" required value={form.endPoint} onChange={e => setForm({ ...form, endPoint: e.target.value })} /></div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Shift</label>
                                    <select className="form-input form-select" value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
                                        <option value="MORNING">Morning</option><option value="EVENING">Evening</option><option value="BOTH">Both</option>
                                    </select>
                                </div>
                                <div className="form-group"><label className="form-label">Departure Time</label><input type="time" className="form-input" value={form.departureTime} onChange={e => setForm({ ...form, departureTime: e.target.value })} /></div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">✓ Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
