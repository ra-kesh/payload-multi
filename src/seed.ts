import 'dotenv/config'

import { getPayload } from 'payload'
import type { Payload } from 'payload'

import config from '@payload-config'

import type { Business, User } from './payload-types'

type UserRole = NonNullable<User['roles']>[number]

type BusinessSeedInput = Omit<Business, 'id' | 'updatedAt' | 'createdAt'>

const businessesSeed: BusinessSeedInput[] = [
  {
    name: 'Lakeside Bakery',
    slug: 'lakeside-bakery',
    status: 'published',
    tagline: 'Small-batch breads and pastries from the waterfront.',
    description:
      'Lakeside Bakery is a neighborhood spot for sourdough loaves, laminated pastries, and seasonal treats.\n\nStop by the counter for fresh coffee or preorder online for next-day pickup.',
    contact: {
      email: 'hello@lakeside.dev',
      phone: '+1 (555) 010-1001',
      website: 'https://lakeside.dev',
    },
    isFeatured: true,
  },
  {
    name: 'Brightbyte Studio',
    slug: 'brightbyte-studio',
    status: 'published',
    tagline: 'Brand and product design for growing startups.',
    description:
      'Brightbyte Studio partners with founders to launch and scale digital products. From research to polished UI systems, we help teams ship faster.',
    contact: {
      email: 'hi@brightbyte.dev',
      phone: '+1 (555) 010-2255',
      website: 'https://brightbyte.dev',
    },
    theme: {
      primaryColor: '#111827',
      accentColor: '#f97316',
      backgroundColor: '#f3f4f6',
    },
    isFeatured: true,
  },
  {
    name: 'Evergreen Landscapes',
    slug: 'evergreen-landscapes',
    status: 'published',
    tagline: 'Modern outdoor spaces, built to last.',
    description:
      'Evergreen Landscapes designs and maintains commercial and residential outdoor environments across the region. We combine sustainable materials with thoughtful planting plans.',
    contact: {
      email: 'projects@evergreen.dev',
      phone: '+1 (555) 010-8899',
      website: 'https://evergreen.dev',
    },
  },
]

const superAdminSeed: {
  name: string
  email: string
  password: string
  roles: UserRole[]
} = {
  name: 'Seed Super Admin',
  email: process.env.SEED_SUPER_ADMIN_EMAIL ?? 'seed-admin@example.com',
  password: process.env.SEED_SUPER_ADMIN_PASSWORD ?? 'payload',
  roles: ['super-admin'],
}

const businessOwnerSeeds = [
  {
    name: 'Lakeside Owner',
    email: 'owner@lakeside.dev',
    password: 'payload',
    roles: ['business-owner'],
    businessSlug: 'lakeside-bakery',
  },
] satisfies Array<{
  name: string
  email: string
  password: string
  roles: UserRole[]
  businessSlug: string
}>

const upsertBusinesses = async (payload: Payload) => {
  const businessDocs = new Map<string, Business>()

  for (const business of businessesSeed) {
    const existing = await payload.find({
      collection: 'businesses',
      limit: 1,
      overrideAccess: true,
      where: {
        slug: {
          equals: business.slug,
        },
      },
    })

    const doc =
      existing.totalDocs > 0
        ? await payload.update({
            collection: 'businesses',
            data: business,
            id: existing.docs[0].id,
            overrideAccess: true,
          })
        : await payload.create({
            collection: 'businesses',
            data: business,
            overrideAccess: true,
          })

    businessDocs.set(doc.slug, doc)
  }

  return businessDocs
}

const ensureSuperAdmin = async (payload: Payload) => {
  const existing = await payload.find({
    collection: 'users',
    limit: 1,
    overrideAccess: true,
    where: {
      email: {
        equals: superAdminSeed.email,
      },
    },
  })

  if (existing.totalDocs > 0) {
    const user = existing.docs[0]
    const existingRoles = Array.isArray(user.roles) ? (user.roles as UserRole[]) : []
    const nextRoles = Array.from(new Set<UserRole>([...existingRoles, ...superAdminSeed.roles]))

    await payload.update({
      collection: 'users',
      data: {
        name: user.name ?? superAdminSeed.name,
        roles: nextRoles,
        ...(superAdminSeed.password ? { password: superAdminSeed.password } : {}),
      },
      id: user.id,
      overrideAccess: true,
    })

    return
  }

  await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: superAdminSeed,
  })
}

const upsertBusinessOwners = async (payload: Payload, businessDocs: Map<string, Business>) => {
  for (const owner of businessOwnerSeeds) {
    const business = businessDocs.get(owner.businessSlug)

    if (!business) {
      payload.logger.warn(
        `• Skipped business owner ${owner.email} — business "${owner.businessSlug}" not found.`,
      )
      continue
    }

    const existing = await payload.find({
      collection: 'users',
      limit: 1,
      overrideAccess: true,
      where: {
        email: {
          equals: owner.email,
        },
      },
    })

    const membership = [
      {
        business: business.id,
      },
    ] satisfies NonNullable<User['businessMemberships']>

    if (existing.totalDocs > 0) {
      const user = existing.docs[0]
      const existingRoles = Array.isArray(user.roles) ? (user.roles as UserRole[]) : []
      const roles = Array.from(new Set<UserRole>([...existingRoles, ...owner.roles]))

      await payload.update({
        collection: 'users',
        id: user.id,
        overrideAccess: true,
        data: {
          name: user.name ?? owner.name,
          roles,
          businessMemberships: membership,
          ...(owner.password ? { password: owner.password } : {}),
        },
      })

      continue
    }

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: owner.name,
        email: owner.email,
        password: owner.password,
        roles: owner.roles,
        businessMemberships: membership,
      },
    })
  }
}

async function run(): Promise<void> {
  const payload = await getPayload({ config })

  payload.logger.info('▶︎ Bootstrapping multi-tenant demo data...')

  await ensureSuperAdmin(payload)
  payload.logger.info(`• Super admin ready at ${superAdminSeed.email}`)

  const businessDocs = await upsertBusinesses(payload)
  payload.logger.info(`• Seeded ${businessDocs.size} businesses`)

  await upsertBusinessOwners(payload, businessDocs)
  payload.logger.info(`• Seeded business owner accounts`)

  payload.logger.info('✅ Done')
  process.exit(0)
}

run().catch((error) => {
  console.error('Seeding failed:', error)
  process.exit(1)
})
