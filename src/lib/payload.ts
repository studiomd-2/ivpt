import crypto from 'node:crypto'
import type { Config, Member, User } from '@/payload-types'

type CollectionSlug = keyof Config['collections']

type StoredUser = Omit<User, 'password'> & {
  passwordHash: string
  passwordSalt: string
}

interface MockStore {
  members: Member[]
  users: Map<string, StoredUser>
  secret: string
}

const nowIso = '2026-01-15T00:00:00.000Z'

const SEEDED_MEMBERS: Member[] = [
  {
    id: 'member-1',
    _order: '01',
    name: 'Kim Taehyung',
    korean: '김태형',
    positions: 'Vocalist · Visual',
    generation: '3RD',
    debut: 'June 13, 2013',
    group: 'BTS',
    company: 'BIGHIT MUSIC',
    birthDate: 'December 30, 1995',
    birthplace: 'Daegu, South Korea',
    color: 'pink',
    bio: 'Baritone warmth with classic film sensibilities. Anchors the December chapter with late-night acoustic sessions and city photography walks.',
    wins: 14,
    firstWin: 'May 5, 2015',
    portrait: null,
    photoCredit: 'Photo credit: 티비텐 (TV10) — CC BY 3.0',
    dates: [
      {
        id: 'stop-1',
        page: 1,
        date: '2026-12-03T12:00:00.000Z',
        zone: 'KST',
        city: 'Seoul',
        country: 'South Korea',
        venue: 'Seongsu Listening Room',
        event: 'Chapter 01 · Winter Film & Vinyl Session',
      },
      {
        id: 'stop-2',
        page: 6,
        date: '2026-12-12T12:00:00.000Z',
        zone: 'CET',
        city: 'Paris',
        country: 'France',
        venue: 'Palais de Tokyo Terrace',
        event: 'Chapter 06 · Midnight Jazz Orbit',
      },
      {
        id: 'stop-3',
        page: 12,
        date: '2026-12-26T12:00:00.000Z',
        zone: 'JST',
        city: 'Tokyo',
        country: 'Japan',
        venue: 'Daikanyama T-Site Garden',
        event: 'Chapter 12 · Year-End Polaroid Exchange',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'member-2',
    _order: '02',
    name: 'Lee Juyeon',
    korean: '이주연',
    positions: 'Main Dancer · Vocalist',
    generation: '4TH',
    debut: 'December 6, 2017',
    group: 'THE BOYZ',
    company: 'IST Entertainment',
    birthDate: 'January 15, 1998',
    birthplace: 'Gwangju, Gyeonggi, South Korea',
    color: 'blue',
    bio: 'Precision movement meets calm, understated charisma. Hosts architectural walking routes and stage-craft showcases across coastal stops.',
    wins: 9,
    firstWin: 'May 7, 2019',
    portrait: null,
    photoCredit: 'Photo credit: Marie Claire Korea — CC BY 3.0',
    dates: [
      {
        id: 'stop-4',
        page: 2,
        date: '2026-12-05T12:00:00.000Z',
        zone: 'KST',
        city: 'Busan',
        country: 'South Korea',
        venue: 'Haeundae Harbor Pavilion',
        event: 'Chapter 02 · Blue Hour Choreography Lab',
      },
      {
        id: 'stop-5',
        page: 7,
        date: '2026-12-14T12:00:00.000Z',
        zone: 'GMT',
        city: 'London',
        country: 'United Kingdom',
        venue: 'Southbank Riverfront Hall',
        event: 'Chapter 07 · Frequency & Motion Archive',
      },
      {
        id: 'stop-6',
        page: 13,
        date: '2026-12-27T12:00:00.000Z',
        zone: 'EST',
        city: 'New York',
        country: 'United States',
        venue: 'Chelsea Warehouse 04',
        event: 'Chapter 13 · Final Orbit Gathering',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'member-3',
    _order: '03',
    name: 'Jeong Yunho',
    korean: '정윤호',
    positions: 'Main Dancer · Vocalist',
    generation: '4TH',
    debut: 'October 24, 2018',
    group: 'ATEEZ',
    company: 'KQ Entertainment',
    birthDate: 'March 23, 1999',
    birthplace: 'Gwangju, South Korea',
    color: 'gold',
    bio: 'Bright energy and boundless stage stamina. Commands the tour compass with sunrise harbor broadcasts and fan passport stampings.',
    wins: 11,
    firstWin: 'June 20, 2019',
    portrait: null,
    photoCredit: 'Photo credit: Marie Claire Korea — CC BY 3.0',
    dates: [
      {
        id: 'stop-7',
        page: 3,
        date: '2026-12-07T12:00:00.000Z',
        zone: 'JST',
        city: 'Osaka',
        country: 'Japan',
        venue: 'Nakanoshima Art Wharf',
        event: 'Chapter 03 · Golden Compass Broadcast',
      },
      {
        id: 'stop-8',
        page: 8,
        date: '2026-12-17T12:00:00.000Z',
        zone: 'PST',
        city: 'Los Angeles',
        country: 'United States',
        venue: 'Arts District Courtyard',
        event: 'Chapter 08 · Pacific Horizon Showcase',
      },
      {
        id: 'stop-9',
        page: 14,
        date: '2026-12-24T12:00:00.000Z',
        zone: 'AEDT',
        city: 'Sydney',
        country: 'Australia',
        venue: 'Barangaroo South Pier',
        event: 'Chapter 14 · Southern Cross Listening Party',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'member-4',
    _order: '04',
    name: 'Jung Sungchan',
    korean: '정성찬',
    positions: 'Rapper · Vocalist',
    generation: '5TH',
    debut: 'September 4, 2023',
    group: 'RIIZE',
    company: 'SM Entertainment',
    birthDate: 'September 13, 2001',
    birthplace: 'Seoul, South Korea',
    color: 'teal',
    bio: 'Crisp cadence and effortless athletic poise. Curates the club’s sea-glass aesthetic, late-afternoon café meetups, and tape-loop demos.',
    wins: 7,
    firstWin: 'January 18, 2024',
    portrait: null,
    photoCredit: 'Photo credit: K-POPIT 케이팝잇 TV10 — CC BY 3.0',
    dates: [
      {
        id: 'stop-10',
        page: 4,
        date: '2026-12-09T12:00:00.000Z',
        zone: 'SGT',
        city: 'Singapore',
        country: 'Singapore',
        venue: 'Gillman Barracks Studio 9',
        event: 'Chapter 04 · Emerald Frequency Session',
      },
      {
        id: 'stop-11',
        page: 9,
        date: '2026-12-19T12:00:00.000Z',
        zone: 'ICT',
        city: 'Bangkok',
        country: 'Thailand',
        venue: 'Warehouse 30 Charoenkrung',
        event: 'Chapter 09 · Riverside Tape Club',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'member-5',
    _order: '05',
    name: 'Park Sunghoon',
    korean: '박성훈',
    positions: 'Vocalist · Dancer',
    generation: '4TH',
    debut: 'November 30, 2020',
    group: 'ENHYPEN',
    company: 'BELIFT LAB',
    birthDate: 'December 8, 2002',
    birthplace: 'Namyangju, Gyeonggi, South Korea',
    color: 'silver',
    bio: 'Cool silver precision forged on ice and stage alike. Closes the winter circuit with frost-lit galleries and acoustic reflections.',
    wins: 10,
    firstWin: 'May 4, 2021',
    portrait: null,
    photoCredit: 'Photo credit: K-POPIT 케이팝잇 — CC BY 4.0',
    dates: [
      {
        id: 'stop-12',
        page: 5,
        date: '2026-12-10T12:00:00.000Z',
        zone: 'KST',
        city: 'Seoul',
        country: 'South Korea',
        venue: 'Hannam Glass Atrium',
        event: 'Chapter 05 · Silver Edge Winter Salon',
      },
      {
        id: 'stop-13',
        page: 10,
        date: '2026-12-21T12:00:00.000Z',
        zone: 'CET',
        city: 'Berlin',
        country: 'Germany',
        venue: 'Kraftwerk Mezzanine',
        event: 'Chapter 10 · Solstice Echoes',
      },
      {
        id: 'stop-14',
        page: 11,
        date: '2026-12-23T12:00:00.000Z',
        zone: 'EST',
        city: 'Toronto',
        country: 'Canada',
        venue: 'Distillery Winter Loft',
        event: 'Chapter 11 · Northern Orbit Signal',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
]

const globalForMock = globalThis as unknown as { __stayMockStore?: MockStore }

function getStore(): MockStore {
  if (!globalForMock.__stayMockStore) {
    globalForMock.__stayMockStore = {
      members: SEEDED_MEMBERS,
      users: new Map(),
      secret: process.env.PAYLOAD_SECRET || crypto.randomBytes(32).toString('hex'),
    }
  }
  return globalForMock.__stayMockStore
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex')
}

function signToken(payload: { id: string; email: string; collection: 'users'; exp: number }, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

function verifyToken(token: string, secret: string): { id: string; email: string; collection: 'users'; exp: number } | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.exp !== 'number') return null
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

function toPublicUser(stored: StoredUser): User {
  const { passwordHash: _h, passwordSalt: _s, ...user } = stored
  return user
}

export async function getPayloadClient() {
  const store = getStore()

  return {
    async find<T extends CollectionSlug>(args: {
      collection: T
      overrideAccess?: boolean
      where?: Record<string, { equals?: unknown }>
      depth?: number
      limit?: number
      draft?: boolean
      sort?: string
    }): Promise<{ docs: Config['collections'][T][] }> {
      if (args.collection === 'members') {
        let docs = [...store.members]
        if (args.sort === '_order') {
          docs.sort((a, b) => (a._order || '').localeCompare(b._order || ''))
        }
        if (args.where) {
          for (const [key, cond] of Object.entries(args.where)) {
            if (cond && 'equals' in cond) {
              docs = docs.filter((doc) => (doc as unknown as Record<string, unknown>)[key] === cond.equals)
            }
          }
        }
        if (typeof args.limit === 'number') {
          docs = docs.slice(0, args.limit)
        }
        return { docs: docs as Config['collections'][T][] }
      }

      if (args.collection === 'users') {
        let docs = Array.from(store.users.values()).map(toPublicUser)
        if (args.where) {
          for (const [key, cond] of Object.entries(args.where)) {
            if (cond && 'equals' in cond) {
              docs = docs.filter((doc) => (doc as unknown as Record<string, unknown>)[key] === cond.equals)
            }
          }
        }
        if (typeof args.limit === 'number') {
          docs = docs.slice(0, args.limit)
        }
        return { docs: docs as Config['collections'][T][] }
      }

      return { docs: [] }
    },

    async create(args: {
      collection: 'users'
      overrideAccess?: boolean
      data: { email: string; password: string; displayName: string; country: string; bio?: string }
    }): Promise<User> {
      const email = args.data.email.trim().toLowerCase()
      for (const existing of store.users.values()) {
        if (existing.email === email) {
          throw new Error('A user with that email already exists.')
        }
      }
      const id = crypto.randomUUID()
      const salt = crypto.randomBytes(16).toString('hex')
      const passwordHash = hashPassword(args.data.password, salt)
      const timestamp = new Date().toISOString()
      const stored: StoredUser = {
        id,
        email,
        displayName: args.data.displayName,
        country: args.data.country,
        bio: args.data.bio ?? '',
        favorite: null,
        passportNumber: `ST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: timestamp,
        updatedAt: timestamp,
        collection: 'users',
        passwordHash,
        passwordSalt: salt,
      }
      store.users.set(id, stored)
      return toPublicUser(stored)
    },

    async update(args: {
      collection: 'users'
      id: string | number
      user?: User
      overrideAccess?: boolean
      data: { displayName?: string; country?: string; bio?: string }
    }): Promise<User> {
      const existing = store.users.get(String(args.id))
      if (!existing) {
        throw new Error('User not found.')
      }
      const updated: StoredUser = {
        ...existing,
        displayName: args.data.displayName ?? existing.displayName,
        country: args.data.country ?? existing.country,
        bio: args.data.bio ?? existing.bio,
        updatedAt: new Date().toISOString(),
      }
      store.users.set(existing.id, updated)
      return toPublicUser(updated)
    },

    async login(args: {
      collection: 'users'
      data: { email: string; password: string }
    }): Promise<{ user: User; token: string }> {
      const email = args.data.email.trim().toLowerCase()
      const found = Array.from(store.users.values()).find((u) => u.email === email)
      if (!found) {
        throw new Error('Invalid email or password.')
      }
      const candidateHash = hashPassword(args.data.password, found.passwordSalt)
      const a = Buffer.from(candidateHash, 'hex')
      const b = Buffer.from(found.passwordHash, 'hex')
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        throw new Error('Invalid email or password.')
      }
      const token = signToken(
        {
          id: found.id,
          email: found.email,
          collection: 'users',
          exp: Date.now() + 604800 * 1000,
        },
        store.secret,
      )
      return { user: toPublicUser(found), token }
    },

    async auth(args: { headers: Headers }): Promise<{ user: User | null }> {
      const authHeader = args.headers.get('Authorization') || ''
      const match = authHeader.match(/^(?:JWT|Bearer)\s+(.+)$/i)
      if (!match) return { user: null }
      const verified = verifyToken(match[1].trim(), store.secret)
      if (!verified) return { user: null }
      const found = store.users.get(verified.id)
      if (!found) return { user: null }
      return { user: toPublicUser(found) }
    },
  }
}

export async function findBySlug<T extends CollectionSlug>(
  collection: T,
  slug: string,
  options?: {
    draft?: boolean
    depth?: number
  },
): Promise<Config['collections'][T] | null> {
  const payload = await getPayloadClient()
  const { draft = false, depth = 2 } = options ?? {}

  const result = await payload.find({
    collection,
    overrideAccess: false,
    where: {
      slug: { equals: slug },
    },
    depth,
    limit: 1,
    draft,
  })

  return (result.docs[0] as Config['collections'][T]) ?? null
}

export async function findByField<T extends CollectionSlug>(
  collection: T,
  field: string,
  value: string,
  options?: {
    draft?: boolean
    depth?: number
  },
): Promise<Config['collections'][T] | null> {
  const payload = await getPayloadClient()
  const { draft = false, depth = 2 } = options ?? {}

  const result = await payload.find({
    collection,
    overrideAccess: false,
    where: {
      [field]: { equals: value },
    },
    depth,
    limit: 1,
    draft,
  })

  return (result.docs[0] as Config['collections'][T]) ?? null
}
