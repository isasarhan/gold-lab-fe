import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { SIGNED_OUT_PARAM } from '@/lib/signed-out-param';

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = nextUrl.pathname;

  // Redirect /account/* → /admin/* (consolidate into single layout)
  if (pathname.startsWith('/account/')) {
    const adminPath = pathname.replace('/account/', '/admin/');
    return NextResponse.redirect(new URL(adminPath, nextUrl));
  }

  // Protect /admin/* routes — unauthenticated users go to /login
  if (pathname.startsWith('/admin/')) {
    if (!isLoggedIn) {
      const loginUrl = new URL('/login', nextUrl);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Redirect authenticated users away from auth pages
  // (except right after signing out: the login page clears a session that is still there)
  if (isLoggedIn && !nextUrl.searchParams.has(SIGNED_OUT_PARAM) && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/admin/dashboard', nextUrl));
  }

  // Root redirect
  if (pathname === '/') {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL('/admin/dashboard', nextUrl));
    }
    return NextResponse.redirect(new URL('/login', nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
