import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

export default function StudentBusInfo() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/students/profile').then(r => setProfile(r.data.data)).catch(console.error).finally(() => setLoading(false));
    }, []);

    if (loading) return <Layout title="Bus Info"><div className="loading-center"><div className="loading-spinner" /></div></Layout>;

    const bus = profile?.busAssignment?.bus;
    const route = bus?.routes?.[0]?.route;

    return (
        <Layout title="Bus Info">
            <div className="page-header"><h1 className="page-title">🚌 My Bus Information</h1></div>
            {bus ? (
                <div className="grid-2">
                    <div className="card">
                        <div className="card-header"><span className="card-title">Bus Details</span></div>
                        {[
                            { label: 'Bus Number', value: bus.busNumber },
                            { label: 'Plate Number', value: bus.plateNumber || '—' },
                            { label: 'My Seat', value: `Seat ${profile.busAssignment.seatNumber}` },
                            { label: 'Capacity', value: `${bus.capacity} seats` },
                            { label: 'Driver', value: bus.driver?.user?.name || 'Unknown' },
                            { label: 'Driver Phone', value: bus.driver?.phone || '—' },
                        ].map(i => (
                            <div key={i.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                                <span className="text-muted">{i.label}</span>
                                <span style={{ fontWeight: 600 }}>{i.value}</span>
                            </div>
                        ))}
                    </div>
                    <div className="card">
                        <div className="card-header"><span className="card-title">Route & Stops</span></div>
                        {route ? (
                            <>
                                <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>{route.name}</p>
                                <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>🕐 Departure: {route.departureTime}</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {(Array.isArray(route.stops) ? route.stops : JSON.parse(route.stops || '[]')).map((stop, idx) => (
                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--dark-surface)', borderRadius: 10 }}>
                                            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#818cf8', flexShrink: 0 }}>{idx + 1}</div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14 }}>{stop.name}</div>
                                                {stop.arrivalTime && <div style={{ fontSize: 12, color: '#94a3b8' }}>🕐 {stop.arrivalTime}</div>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : <div className="empty-state"><div className="empty-state-icon">🗺️</div><h3>No Route Assigned</h3></div>}
                    </div>
                </div>
            ) : (
                <div className="card"><div className="empty-state"><div className="empty-state-icon">🚌</div><h3>Not Assigned to a Bus</h3><p>Please contact the admin to get assigned</p></div></div>
            )}
        </Layout>
    );
}
