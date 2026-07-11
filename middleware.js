import { NextResponse } from 'next/server';

export function middleware(request) {
    const token = request.cookies.get('admin_token')?.value;
    const isLoginPath = request.nextUrl.pathname === '/admin/login';
    const isAdminPath = request.nextUrl.pathname.startsWith('/admin');

    // Proteksi semua rute admin kecuali halaman login
    if (isAdminPath && !isLoginPath) {
        if (!token) {
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }
        // Token ada — verifikasi format dasar (JWT = 3 bagian dipisahkan titik)
        const parts = token.split('.');
        if (parts.length !== 3) {
            // Token tidak valid, hapus cookie dan redirect ke login
            const response = NextResponse.redirect(new URL('/admin/login', request.url));
            response.cookies.delete('admin_token');
            return response;
        }
    }

    // Jika sudah login dan mengakses halaman login, redirect ke dashboard
    if (isLoginPath && token) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*'],
};
