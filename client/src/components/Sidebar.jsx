import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const adminLinks = [
    { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/admin/students', icon: '🎓', label: 'Students' },
    { path: '/admin/buses', icon: '🚌', label: 'Buses' },
    { path: '/admin/routes', icon: '🗺️', label: 'Routes' },
    { path: '/admin/drivers', icon: '🚘', label: 'Drivers' },
    { path: '/admin/assignments', icon: '💺', label: 'Seat Assignments' },
    { path: '/admin/nfc', icon: '🪪', label: 'NFC Cards' },
    { path: '/admin/attendance', icon: '📋', label: 'Attendance' },
    { path: '/admin/reports', icon: '📈', label: 'Reports' },
    { path: '/admin/issues', icon: '⚠️', label: 'Bus Issues' },
];

const studentLinks = [
    { path: '/student/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/student/attendance', icon: '📋', label: 'My Attendance' },
    { path: '/student/bus-info', icon: '🚌', label: 'Bus Info' },
];

const driverLinks = [
    { path: '/driver/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/driver/students', icon: '📋', label: 'Student List' },
    { path: '/driver/report-issue', icon: '⚠️', label: 'Report Issue' },
];

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const links = user?.role === 'ADMIN' ? adminLinks : user?.role === 'DRIVER' ? driverLinks : studentLinks;

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-icon">🚌</div>
                <div>
                    <div className="logo-text">BusTrack</div>
                    <div className="logo-subtext">Transport System</div>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section-title">
                    {user?.role === 'ADMIN' ? 'Admin Panel' : user?.role === 'DRIVER' ? 'Driver Panel' : 'Student Portal'}
                </div>
                {links.map(link => (
                    <NavLink key={link.path} to={link.path} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span style={{ fontSize: 18 }}>{link.icon}</span>
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                        <div className="user-role">{user?.role}</div>
                    </div>
                    <button onClick={handleLogout} title="Logout"
                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 18, padding: 4, borderRadius: 6, transition: 'color 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.color = '#ef4444'}
                        onMouseOut={e => e.currentTarget.style.color = '#94a3b8'}
                    >
                        🚪
                    </button>
                </div>
            </div>
        </aside>
    );
}
