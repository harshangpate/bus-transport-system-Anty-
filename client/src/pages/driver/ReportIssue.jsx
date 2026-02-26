import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function DriverReportIssue() {
    const [buses, setBuses] = useState([]);
    const [form, setForm] = useState({ busId: '', type: 'BREAKDOWN', description: '', severity: 'MEDIUM' });
    const [submitting, setSubmitting] = useState(false);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        api.get('/drivers/profile').then(r => {
            const p = r.data.data;
            setProfile(p);
            if (p.bus) setForm(f => ({ ...f, busId: String(p.bus.id) }));
        }).catch(console.error);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault(); setSubmitting(true);
        try {
            await api.post('/issues', form);
            toast.success('Issue reported successfully!');
            setForm({ ...form, description: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to report'); }
        finally { setSubmitting(false); }
    };

    return (
        <Layout title="Report Issue">
            <div className="page-header"><h1 className="page-title">⚠️ Report Bus Issue</h1><p className="page-subtitle">Report any problems with your bus to the admin</p></div>
            <div className="card" style={{ maxWidth: 600 }}>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Bus</label>
                        <input className="form-input" disabled value={profile?.bus?.busNumber || 'Loading...'} readOnly />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Issue Type *</label>
                        <select className="form-input form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                            <option value="BREAKDOWN">🔧 Breakdown</option>
                            <option value="DELAY">⏰ Delay</option>
                            <option value="ROUTE_CHANGE">🗺️ Route Change</option>
                            <option value="OTHER">❓ Other</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Severity</label>
                        <select className="form-input form-select" value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
                            <option value="LOW">🟢 Low — Minor inconvenience</option>
                            <option value="MEDIUM">🟡 Medium — Needs attention</option>
                            <option value="HIGH">🔴 High — Urgent</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea className="form-input" rows="4" required placeholder="Describe the issue in detail..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
                    </div>
                    <button type="submit" className="btn btn-danger btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
                        {submitting ? 'Reporting...' : '⚠️ Submit Report'}
                    </button>
                </form>
            </div>
        </Layout>
    );
}
