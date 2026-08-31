'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const NAV = [
    { href: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/admin/orders', icon: '📦', label: 'Orders' },
    { href: '/admin/broadcast', icon: '📧', label: 'Broadcast' },
    { href: '/admin/settings', icon: '⚙️', label: 'Settings' },
];

export default function AdminLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const [drawerOpen, setDrawerOpen] = useState(false);

    if (pathname === '/admin' || pathname === '/admin/login') return children;

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/admin/login');
    };

    const closeDrawer = () => setDrawerOpen(false);

    const SidebarContent = () => (
        <div className="admin-nav">
            {NAV.map(item => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    className={`admin-nav-item${pathname.startsWith(item.href) ? ' active' : ''}`}
                >
                    <span className="admin-nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                </Link>
            ))}
            <div style={{ flex: 1, minHeight: 20 }} />
            <Link href="/" className="admin-nav-item" onClick={closeDrawer}>
                <span className="admin-nav-icon">🌐</span>
                <span>Lihat Website</span>
            </Link>
            <button
                onClick={handleLogout}
                className="admin-nav-item admin-nav-logout"
            >
                <span className="admin-nav-icon">🚪</span>
                <span>Logout</span>
            </button>
        </div>
    );

    return (
        <div className="admin-layout-root">
            {/* Desktop Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-logo">⚡ UtaraCreative</div>
                <div className="admin-menu-label">Menu</div>
                <SidebarContent />
            </aside>

            {/* Right side wrapper */}
            <div className="admin-content-wrap">
                {/* Mobile Top Bar */}
                <div className="admin-mobile-topbar">
                    <div className="admin-sidebar-logo" style={{ marginBottom: 0, fontSize: '1.05rem' }}>⚡ UtaraCreative</div>
                    <button
                        className="admin-hamburger"
                        onClick={() => setDrawerOpen(true)}
                        aria-label="Buka Menu"
                    >
                        <span /><span /><span />
                    </button>
                </div>

                <main className="admin-main">
                    {children}
                </main>
            </div>

            {/* Mobile Drawer Overlay */}
            {drawerOpen && (
                <div className="admin-drawer-overlay" onClick={closeDrawer} />
            )}

            {/* Mobile Drawer */}
            <aside className={`admin-drawer${drawerOpen ? ' open' : ''}`}>
                <div className="admin-drawer-header">
                    <div className="admin-sidebar-logo" style={{ marginBottom: 0 }}>⚡ UtaraCreative</div>
                    <button className="admin-drawer-close" onClick={closeDrawer}>✕</button>
                </div>
                <div className="admin-menu-label">Menu</div>
                <SidebarContent />
            </aside>
        </div>
    );
}

