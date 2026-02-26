import Sidebar from './Sidebar';

export default function Layout({ children, title }) {
    return (
        <div className="layout">
            <Sidebar />
            <div className="main-content">
                <div className="topbar">
                    <span className="topbar-title">{title}</span>
                    <div className="topbar-actions">
                        <span style={{ fontSize: 13, color: '#94a3b8' }}>
                            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                    </div>
                </div>
                <div className="page-content page-enter">{children}</div>
            </div>
        </div>
    );
}
