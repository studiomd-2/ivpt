import { getClubMembers } from '@/lib/club'
import Club from './club'

export default async function HomePage() {
  const members = await getClubMembers()
  return <Club members={members} />
}
