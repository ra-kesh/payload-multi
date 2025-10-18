import { TRPCError } from '@trpc/server'
import { headers as getHeaders } from 'next/headers'
import type { Payload } from 'payload'
import { z } from 'zod'

import { isSuperAdmin } from '@/access/isSuperAdmin'
import type { User } from '@/payload-types'
import { baseProcedure, createTRPCRouter } from '@/trpc/init'

const publishedFilter = {
  status: {
    equals: 'published',
  },
}

const getSession = async (db: Payload) => {
  try {
    const headers = await getHeaders()

    return await db.auth({ headers })
  } catch (_error) {
    return null
  }
}

const getMembershipBusinessIds = (user?: User | null) => {
  if (!user?.businessMemberships?.length) {
    return new Set<string>()
  }

  return user.businessMemberships.reduce((ids, membership) => {
    const business = membership?.business

    if (typeof business === 'string') {
      ids.add(business)
    } else if (business && typeof business === 'object' && 'id' in business && typeof business.id === 'string') {
      ids.add(business.id)
    }

    return ids
  }, new Set<string>())
}

export const businessesRouter = createTRPCRouter({
  getOne: baseProcedure
    .input(
      z.object({
        slug: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const session = await getSession(ctx.db)
      const user = session?.user as User | undefined
      const membershipIds = getMembershipBusinessIds(user)
      const superAdmin = isSuperAdmin(user)

      const where: Record<string, unknown> = {
        slug: {
          equals: input.slug,
        },
      }

      if (superAdmin) {
        // super admins can access all tenants
      } else if (membershipIds.size > 0) {
        where.or = [
          publishedFilter,
          {
            id: {
              in: Array.from(membershipIds),
            },
          },
        ]
      } else {
        Object.assign(where, publishedFilter)
      }

      const result = await ctx.db.find({
        collection: 'businesses',
        depth: 1,
        pagination: false,
        limit: 1,
        where,
      })

      const business = result.docs[0]

      if (!business) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Business not found.',
        })
      }

      return business
    }),
  listPublished: baseProcedure
    .input(
      z
        .object({
          featuredOnly: z.boolean().optional(),
          includeUnpublished: z.boolean().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {}
      const session = await getSession(ctx.db)
      const user = session?.user as User | undefined
      const membershipIds = getMembershipBusinessIds(user)
      const superAdmin = isSuperAdmin(user)

      const includeUnpublished = Boolean(input?.includeUnpublished) && (superAdmin || membershipIds.size > 0)

      if (includeUnpublished) {
        if (superAdmin) {
          // show all businesses, no status filter
        } else if (membershipIds.size > 0) {
          where.or = [
            publishedFilter,
            {
              id: {
                in: Array.from(membershipIds),
              },
            },
          ]
        }
      } else {
        Object.assign(where, publishedFilter)
      }

      if (input?.featuredOnly) {
        where.isFeatured = {
          equals: true,
        }
      }

      const businesses = await ctx.db.find({
        collection: 'businesses',
        depth: 1,
        pagination: false,
        sort: '-createdAt',
        where,
      })

      return businesses.docs
    }),
})
