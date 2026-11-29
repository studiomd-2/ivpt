import 'server-only'
import { cookies } from 'next/headers'
import { getPayloadClient } from './payload'

export function createAppAuth(collection: 'users') {
  const options = {
    httpOnly: true, secure: true, sameSite: 'none' as const,
    path: '/', partitioned: true,
  }
  return {
    async currentUser() {
      const token = (await cookies()).get('app-session')?.value
      if (!token) return null
      const payload = await getPayloadClient()
      const { user } = await payload.auth({
        headers: new Headers({ Authorization: `JWT ${token}` }),
      })
      return user?.collection === collection ? user : null
    },
    async login(email: string, password: string) {
      const payload = await getPayloadClient()
      const result = await payload.login({ collection, data: { email, password } })
      if (!result.token || !result.user) throw new Error('Unable to start session')
      ;(await cookies()).set('app-session', result.token, { ...options, maxAge: 604800 })
      return result.user
    },
    async logout() {
      ;(await cookies()).set('app-session', '', { ...options, maxAge: 0 })
    },
    async refresh() {
      const user = await this.currentUser()
      return user
    },
  }
}

export const appAuth = createAppAuth('users')
