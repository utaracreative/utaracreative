'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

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
    // Start as true so sidebar is hidden on first render (safe for mobile)
    // useEffect will flip it to false if window is actually wide
    const [isMobile, setIsMobile] = useState(true);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth <= 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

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
                    {item.label}
                </Link>
            ))}
            <div style={{ flex: 1 }} />
            <Link href="/" className="admin-nav-item" onClick={closeDrawer}>
                <span className="admin-nav-icon">🌐</span>
                Lihat Website
            </Link>
            <button
                onClick={handleLogout}
                className="admin-nav-item"
                style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: '#9b2020', width: '100%', fontFamily: 'inherit' }}
            >
                <span className="admin-nav-icon">🚪</span>
                Logout
            </button>
        </div>
    );

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f8f9fa', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

            {/* Desktop Sidebar — only when not mobile */}
            {!isMobile && (
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-logo">⚡ UtaraCreative</div>
                    <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', padding: '0 8px', marginBottom: 8 }}>Menu</div>
                    <SidebarContent />
                </aside>
            )}

            {/* Right side wrapper */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowY: 'auto' }}>

                {/* Mobile Top Bar — only on mobile */}
                {isMobile && (
                    <div className="admin-mobile-topbar">
                        <div className="admin-sidebar-logo" style={{ marginBottom: 0, fontSize: '1rem' }}>⚡ UtaraCreative</div>
                        <button
                            className="admin-hamburger"
                            onClick={() => setDrawerOpen(true)}
                            aria-label="Buka Menu"
                        >
                            <span /><span /><span />
                        </button>
                    </div>
                )}

                <main className="admin-main" style={{ flex: 1 }}>
                    {children}
                </main>
            </div>

            {/* Mobile Drawer Overlay */}
            {drawerOpen && (
                <div className="admin-drawer-overlay" onClick={closeDrawer} />
            )}

            {/* Mobile Drawer */}
            {isMobile && (
                <aside className={`admin-drawer${drawerOpen ? ' open' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                        <div className="admin-sidebar-logo" style={{ marginBottom: 0 }}>⚡ UtaraCreative</div>
                        <button className="admin-drawer-close" onClick={closeDrawer}>✕</button>
                    </div>
                    <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', padding: '0 8px', marginBottom: 8 }}>Menu</div>
                    <SidebarContent />
                </aside>
            )}
        </div>
    );
}
