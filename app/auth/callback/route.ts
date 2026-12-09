import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// PKCE callback for OAuth or email links configured with ?code=...
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const destination = new URL('/login?error=confirmation', request.url)
  if (!code) return NextResponse.redirect(destination)
  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) return NextResponse.redirect(destination)
  return NextResponse.redirect(new URL('/dashboard', request.url))
}
