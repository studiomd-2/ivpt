import { unstable_cache } from 'next/cache'
import { getPayloadClient } from './payload'

export const getClubMembers = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'members', overrideAccess: false, limit: 20, depth: 1,
    sort: '_order',
  })
  return result.docs
}, ['club-members', 'passport-2026-v2'], { tags: ['club-members'], revalidate: 60 })
