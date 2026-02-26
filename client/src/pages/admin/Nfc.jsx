import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function NfcPage() {
    const [cards, setCards] = useState([]);
    const [allStudents, setAllStudents] = useState([]);
    const [studentsWithCard, setStudentsWithCard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [simulatorBusId, setSimulatorBusId] = useState('');
    const [buses, setBuses] = useState([]);
    const [tapping, setTapping] = useState({});
    const [lastResult, setLastResult] = useState(null);

    // Assign Card Modal
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignForm, setAssignForm] = useState({ cardUid: '', studentId: '' });
    const [assigning, setAssigning] = useState(false);

    const fetchAll = async () => {
        try {
            const [cardsRes, busesRes, studentsRes] = await Promise.all([
                api.get('/nfc/cards'),
                api.get('/buses'),
                api.get('/students?limit=200'),
            ]);
            setCards(cardsRes.data.data);
            setBuses(busesRes.data.data);
            const allS = studentsRes.data.data;
            setAllStudents(allS.filter(s => !s.nfcCard));       // students WITHOUT a card (for assign dropdown)
            setStudentsWithCard(allS.filter(s => s.nfcCard));   // students WITH a card (for simulator)
        } catch (e) { toast.error('Failed to load data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    // ── NFC Simulator ──────────────────────────────────────
    const simulateTap = async (student, direction) => {
        if (!simulatorBusId) { toast.error('Select a bus first!'); return; }
        const key = `${student.id}-${direction}`;
        setTapping(t => ({ ...t, [key]: true }));
        try {
            const res = await api.post('/nfc/simulate', {
                cardUid: student.nfcCard.cardUid,
                busId: parseInt(simulatorBusId),
                direction,
            });
            const result = res.data;
            setLastResult({ student: student.user.name, direction, ...result, time: new Date().toLocaleTimeString() });
            if (result.valid) toast.success(result.message);
            else toast.error(result.message);
        } catch { toast.error('Tap failed'); }
        finally { setTapping(t => ({ ...t, [key]: false })); }
    };

    // ── Assign Card ────────────────────────────────────────
    const handleAssign = async (e) => {
        e.preventDefault();
        if (!assignForm.cardUid.trim()) { toast.error('Card UID cannot be empty'); return; }
        if (!assignForm.studentId) { toast.error('Select a student'); return; }
        setAssigning(true);
        try {
            // Normalize UID — remove spaces, colons, make uppercase
            const uid = assignForm.cardUid.replace(/[:\s]/g, '').toUpperCase();
            await api.post('/nfc/cards/assign', { cardUid: uid, studentId: parseInt(assignForm.studentId) });
            toast.success(`✅ Card assigned successfully! UID: ${uid}`);
            setShowAssignModal(false);
            setAssignForm({ cardUid: '', studentId: '' });
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to assign card'); }
        finally { setAssigning(false); }
    };

    // ── Deactivate Card ────────────────────────────────────
    const handleDeactivate = async (cardId, cardUid) => {
        if (!confirm(`Deactivate card ${cardUid}?`)) return;
        try {
            await api.put(`/nfc/cards/${cardId}/deactivate`);
            toast.success('Card deactivated');
            fetchAll();
        } catch { toast.error('Failed to deactivate'); }
    };

    return (
        <Layout title="NFC Card Management">
            <div className="page-header">
                <h1 className="page-title">🪪 NFC System</h1>
                <p className="page-subtitle">Manage NFC cards and simulate tap events for testing</p>
            </div>

            {/* ── Step 3: Assign NFC Card Section ── */}
            <div className="card" style={{ marginBottom: 24, borderColor: 'rgba(16,185,129,0.4)' }}>
                <div className="card-header">
                    <div>
                        <span className="card-title" style={{ fontSize: 18 }}>📱 Step 3 — Assign NFC Card to Student</span>
                        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>
                            Enter the Serial Number you read from NFC Tools and select which student this card belongs to.
                        </p>
                    </div>
                    <button className="btn btn-success" onClick={() => setShowAssignModal(true)}>
                        + Assign Card
                    </button>
                </div>

                {/* Quick guide */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                    {[
                        { step: '1', icon: '📱', title: 'Open NFC Tools', desc: 'Open the app on your Samsung S24 FE' },
                        { step: '2', icon: '📋', title: 'Read Card', desc: 'Tap "Read" and scan your Oyster card' },
                        { step: '3', icon: '✏️', title: 'Copy Serial', desc: 'Copy the Serial Number (e.g. A3:B2:C1:D4)' },
                    ].map(g => (
                        <div key={g.step} style={{ background: 'var(--dark-surface)', borderRadius: 12, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(16,185,129,0.2)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{g.step}</div>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: 13 }}>{g.icon} {g.title}</div>
                                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{g.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── NFC Tap Simulator ── */}
            <div className="card" style={{ marginBottom: 24, borderColor: 'rgba(99,102,241,0.4)', background: 'linear-gradient(135deg, #1e293b 0%, #2d1b69 100%)' }}>
                <div className="card-header">
                    <span className="card-title" style={{ fontSize: 18 }}>🎮 NFC Tap Simulator</span>
                    <span style={{ fontSize: 12, color: '#94a3b8', background: 'rgba(99,102,241,0.2)', padding: '4px 12px', borderRadius: 20, border: '1px solid rgba(99,102,241,0.4)' }}>Testing Mode</span>
                </div>
                <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>
                    Simulate students tapping their NFC card when boarding. Morning tap (IN) must happen before evening tap (OUT) is allowed.
                </p>
                <div className="flex-between" style={{ marginBottom: 20, gap: 12 }}>
                    <div style={{ flex: 1 }}>
                        <label className="form-label">Select Bus</label>
                        <select className="form-input form-select" value={simulatorBusId} onChange={e => setSimulatorBusId(e.target.value)}>
                            <option value="">-- Choose a bus --</option>
                            {buses.map(b => <option key={b.id} value={b.id}>{b.busNumber} (Cap: {b.capacity})</option>)}
                        </select>
                    </div>
                    {lastResult && (
                        <div style={{ padding: '12px 16px', borderRadius: 12, background: lastResult.valid ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', border: `1px solid ${lastResult.valid ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`, minWidth: 260 }}>
                            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>{lastResult.time} • Last Tap Result</div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: lastResult.valid ? '#10b981' : '#ef4444' }}>
                                {lastResult.valid ? '✅' : '❌'} {lastResult.message}
                            </div>
                            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{lastResult.student} • {lastResult.direction === 'IN' ? '🌅 Morning' : '🌆 Evening'}</div>
                        </div>
                    )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {loading ? <div className="loading-center"><div className="loading-spinner" /></div>
                        : studentsWithCard.length ? studentsWithCard.map(s => (
                            <div key={s.id} className="nfc-card">
                                <div>
                                    <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{s.user.name}</div>
                                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                                        {s.studentCode} • Card: <span style={{ color: '#818cf8', fontFamily: 'monospace' }}>{s.nfcCard.cardUid}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="nfc-tap-btn nfc-tap-in" disabled={tapping[`${s.id}-IN`]} onClick={() => simulateTap(s, 'IN')}>
                                        {tapping[`${s.id}-IN`] ? '...' : '🌅 Tap IN'}
                                    </button>
                                    <button className="nfc-tap-btn nfc-tap-out" disabled={tapping[`${s.id}-OUT`]} onClick={() => simulateTap(s, 'OUT')}>
                                        {tapping[`${s.id}-OUT`] ? '...' : '🌆 Tap OUT'}
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="empty-state">
                                <div className="empty-state-icon">🪪</div>
                                <h3>No Cards Assigned Yet</h3>
                                <p>Use the "Assign Card" button above to assign an NFC card to a student</p>
                            </div>
                        )}
                </div>
            </div>

            {/* ── All Cards Table ── */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">All Assigned NFC Cards</span>
                    <span className="badge badge-primary">{cards.length} cards</span>
                </div>
                {cards.length ? (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr><th>Card UID</th><th>Student</th><th>Roll No.</th><th>Issued At</th><th>Status</th><th>Action</th></tr>
                            </thead>
                            <tbody>
                                {cards.map(c => (
                                    <tr key={c.id}>
                                        <td><span style={{ fontFamily: 'monospace', fontSize: 13, color: '#818cf8', letterSpacing: 1 }}>{c.cardUid}</span></td>
                                        <td style={{ fontWeight: 600 }}>{c.student?.user?.name || '—'}</td>
                                        <td className="text-muted">{c.student?.rollNumber || '—'}</td>
                                        <td className="text-muted">{new Date(c.issuedAt).toLocaleDateString('en-IN')}</td>
                                        <td><span className={`badge ${c.isActive ? 'badge-success' : 'badge-danger'}`}>{c.isActive ? '🟢 Active' : '🔴 Inactive'}</span></td>
                                        <td>
                                            {c.isActive && (
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDeactivate(c.id, c.cardUid)}>
                                                    Deactivate
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">🪪</div>
                        <h3>No Cards Yet</h3>
                        <p>Assign cards to students using the button above</p>
                    </div>
                )}
            </div>

            {/* ── Assign Card Modal ── */}
            {showAssignModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAssignModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">🪪 Assign NFC Card</h2>
                            <button className="modal-close" onClick={() => setShowAssignModal(false)}>✕</button>
                        </div>

                        <div style={{ padding: '14px 16px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 12, marginBottom: 20 }}>
                            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>📱 <strong style={{ color: '#818cf8' }}>From NFC Tools app</strong>, copy the Serial Number of the card.</p>
                            <p style={{ fontSize: 12, color: '#64748b' }}>Example: <span style={{ fontFamily: 'monospace', color: '#818cf8' }}>A3:B2:C1:D4</span> or <span style={{ fontFamily: 'monospace', color: '#818cf8' }}>A3B2C1D4</span> — both formats work, colons are auto-removed.</p>
                        </div>

                        <form onSubmit={handleAssign}>
                            <div className="form-group">
                                <label className="form-label">Card UID / Serial Number *</label>
                                <input
                                    className="form-input"
                                    placeholder="e.g.  A3:B2:C1:D4  or  A3B2C1D4"
                                    value={assignForm.cardUid}
                                    onChange={e => setAssignForm({ ...assignForm, cardUid: e.target.value })}
                                    style={{ fontFamily: 'monospace', letterSpacing: 1, fontSize: 15 }}
                                    required autoFocus
                                />
                                {assignForm.cardUid && (
                                    <div style={{ marginTop: 6, fontSize: 12, color: '#10b981' }}>
                                        ✓ Will be saved as: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{assignForm.cardUid.replace(/[:\s]/g, '').toUpperCase()}</span>
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Assign to Student *</label>
                                <select
                                    className="form-input form-select"
                                    value={assignForm.studentId}
                                    onChange={e => setAssignForm({ ...assignForm, studentId: e.target.value })}
                                    required
                                >
                                    <option value="">-- Select student without a card --</option>
                                    {allStudents.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.user?.name} • {s.rollNumber} • {s.year} {s.branch}
                                        </option>
                                    ))}
                                </select>
                                {allStudents.length === 0 && (
                                    <p style={{ fontSize: 12, color: '#f59e0b', marginTop: 6 }}>⚠️ All students already have a card assigned.</p>
                                )}
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAssignModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-success" disabled={assigning || allStudents.length === 0}>
                                    {assigning ? 'Assigning...' : '✓ Assign Card'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
