import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function IssuesPage() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchIssues = async () => {
        try { const r = await api.get('/issues'); setIssues(r.data.data); }
        catch { toast.error('Failed'); } finally { setLoading(false); }
    };

    useEffect(() => { fetchIssues(); }, []);

    const updateStatus = async (id, status) => {
        try { await api.put(`/issues/${id}`, { status }); toast.success('Status updated'); fetchIssues(); }
        catch { toast.error('Failed'); }
    };

    const severityBadge = { LOW: 'badge-success', MEDIUM: 'badge-warning', HIGH: 'badge-danger' };
    const statusBadge = { OPEN: 'badge-danger', IN_PROGRESS: 'badge-warning', RESOLVED: 'badge-success' };

    return (
        <Layout title="Bus Issues">
            <div className="page-header"><h1 className="page-title">⚠️ Bus Issues</h1><p className="page-subtitle">Track and resolve reported bus problems</p></div>
            <div className="card">
                {loading ? <div className="loading-center"><div className="loading-spinner" /></div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Bus</th><th>Type</th><th>Description</th><th>Severity</th><th>Reported</th><th>Status</th><th>Action</th></tr></thead>
                            <tbody>
                                {issues.length ? issues.map(i => (
                                    <tr key={i.id}>
                                        <td><span className="badge badge-info">{i.bus?.busNumber}</span></td>
                                        <td>{i.type.replace('_', ' ')}</td>
                                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.description}</td>
                                        <td><span className={`badge ${severityBadge[i.severity]}`}>{i.severity}</span></td>
                                        <td className="text-muted">{new Date(i.reportedAt).toLocaleDateString()}</td>
                                        <td><span className={`badge ${statusBadge[i.status]}`}>{i.status.replace('_', ' ')}</span></td>
                                        <td>
                                            {i.status === 'OPEN' && <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(i.id, 'IN_PROGRESS')}>→ In Progress</button>}
                                            {i.status === 'IN_PROGRESS' && <button className="btn btn-success btn-sm" onClick={() => updateStatus(i.id, 'RESOLVED')}>✓ Resolve</button>}
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon">✅</div><h3>No Issues Reported</h3><p>All buses are running smoothly</p></div></td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
}
