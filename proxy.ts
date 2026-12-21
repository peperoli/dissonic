import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from './utils/supabase/middleware'

export async function proxy(request: NextRequest) {
  const maintenanceMode = process.env.MAINTENANCE_MODE === 'true'

  if (maintenanceMode) {
    if (request.nextUrl.pathname === '/maintenance') {
      return NextResponse.next()
    }
    return NextResponse.redirect(new URL('/maintenance', request.url))
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw\\.js$|offline\\.htm$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
