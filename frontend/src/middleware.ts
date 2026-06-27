import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  // Try to get token from cookies or localStorage via custom logic, 
  // but since Zustand uses localStorage by default and middleware runs on the server, 
  // we might not have access to localStorage here.
  // In a real application, you'd store the auth token in cookies for Next.js middleware to read it.
  
  // For this foundation, we'll check for a generic 'auth_token' cookie.
  const token = request.cookies.get('auth_token')?.value;

  const isAuthPage = 
    request.nextUrl.pathname.startsWith('/login') || 
    request.nextUrl.pathname.startsWith('/register') ||
    request.nextUrl.pathname.startsWith('/forgot-password') ||
    request.nextUrl.pathname.startsWith('/reset-password');

  /*
  const isProtectedRoute = 
    request.nextUrl.pathname.startsWith('/dashboard') || 
    request.nextUrl.pathname.startsWith('/profile') ||
    request.nextUrl.pathname.startsWith('/resume') ||
    request.nextUrl.pathname.startsWith('/github') ||
    request.nextUrl.pathname.startsWith('/skill-gap') ||
    request.nextUrl.pathname.startsWith('/roadmap') ||
    request.nextUrl.pathname.startsWith('/projects') ||
    request.nextUrl.pathname.startsWith('/internships') ||
    request.nextUrl.pathname.startsWith('/interview') ||
    request.nextUrl.pathname.startsWith('/mentor') ||
    request.nextUrl.pathname.startsWith('/settings');
  */

  // If the user is on an auth page and IS authenticated (has token), redirect to dashboard
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If the user is on a protected route and is NOT authenticated, redirect to login
  // Note: For now, we will allow access if no token since this is a foundation and localStorage isn't accessible here.
  // Ideally, backend should set an httpOnly cookie, or frontend should sync token to cookies.
  
  // For strict protection once cookies are set:
  // if (isProtectedRoute && !token) {
  //   return NextResponse.redirect(new URL('/login', request.url));
  // }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/resume/:path*',
    '/github/:path*',
    '/skill-gap/:path*',
    '/roadmap/:path*',
    '/projects/:path*',
    '/internships/:path*',
    '/interview/:path*',
    '/mentor/:path*',
    '/settings/:path*',
  ],
};
