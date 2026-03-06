import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // 1. Create Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // 2. Get User (Try-Catch to prevent blank screens on errors)
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    // 3. Admin Redirect Logic: If admin, push them to /admin unless they are already there or on a system path
    if (user?.email?.toLowerCase() === 'admin@antigravity.com') {
      const { pathname } = request.nextUrl
      
      const isDashboardPath = pathname.startsWith('/admin')
      const isApiPath = pathname.startsWith('/api')
      const isAuthFlow = pathname.startsWith('/login') || pathname.startsWith('/auth')
      
      // If NOT in admin/api/auth area, redirect to admin
      if (!isDashboardPath && !isApiPath && !isAuthFlow) {
        return NextResponse.redirect(new URL('/admin', request.url))
      }
    }
  } catch (e) {
    console.error('Middleware Auth Error:', e);
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
