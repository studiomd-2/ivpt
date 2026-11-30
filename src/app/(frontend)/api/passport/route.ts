import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

const privateHeaders = { 'Cache-Control': 'private, no-store' }
const validOrigin = (request: Request) => {
  const origin = request.headers.get('origin')
  if (!origin) return true
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const proto = request.headers.get('x-forwarded-proto') || 'https'
  const allowed = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.FIGMA_PUBLIC_URL,
    new URL(request.url).origin,
    host ? `${proto}://${host}` : undefined,
    host ? `https://${host}` : undefined,
    host ? `http://${host}` : undefined,
  ].filter(Boolean)
  return allowed.includes(origin)
}
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: privateHeaders })
const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const safeUser = (user: { id: unknown; displayName?: unknown; country?: unknown; bio?: unknown; passportNumber?: unknown; favorite?: unknown; createdAt?: unknown }) => ({
  id: user.id, displayName: user.displayName, country: user.country,
  bio: user.bio, passportNumber: user.passportNumber, favorite: user.favorite, createdAt: user.createdAt,
})

export async function GET() {
  const user = await appAuth.currentUser()
  return reply({ user: user ? safeUser(user) : null })
}

export async function POST(request: Request) {
  if (!validOrigin(request)) return reply({ error: 'Request origin is not allowed.' }, 403)
  try {
    const input = await request.json()
    if (input.action === 'logout') {
      await appAuth.logout()
      return reply({ user: null })
    }
    const email = text(input.email, 254).toLowerCase()
    const password = typeof input.password === 'string' ? input.password : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128)
      return reply({ error: 'Enter a valid email and a password of 8–128 characters.' }, 400)
    if (input.action === 'register') {
      const displayName = text(input.displayName, 40)
      const country = text(input.country, 60)
      if (displayName.length < 2 || !country)
        return reply({ error: 'Please add your name (at least 2 characters) and country.' }, 400)
      const payload = await getPayloadClient()
      await payload.create({
        collection: 'users', overrideAccess: false,
        data: { email, password, displayName, country },
      })
    } else if (input.action !== 'login') {
      return reply({ error: 'Unknown account action.' }, 400)
    }
    const user = await appAuth.login(email, password)
    return reply({ user: safeUser(user) })
  } catch {
    return reply({ error: 'Unable to sign in or register. Check your credentials, or sign in if this email is already registered.' }, 400)
  }
}

export async function PATCH(request: Request) {
  if (!validOrigin(request)) return reply({ error: 'Request origin is not allowed.' }, 403)
  const user = await appAuth.currentUser()
  if (!user) return reply({ error: 'Sign in to update your passport.' }, 401)
  try {
    const input = await request.json()
    const displayName = text(input.displayName, 40)
    const country = text(input.country, 60)
    if (displayName.length < 2 || !country) return reply({ error: 'A name and country are required.' }, 400)
    const payload = await getPayloadClient()
    const saved = await payload.update({
      collection: 'users', id: user.id, user, overrideAccess: false,
      data: { displayName, country, bio: text(input.bio, 240) },
    })
    return reply({ user: safeUser(saved) })
  } catch {
    return reply({ error: 'Your passport could not be saved. Please try again.' }, 400)
  }
}
