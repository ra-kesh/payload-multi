import { z } from 'zod'
import { TRPCError } from '@trpc/server'

import { isSuperAdmin } from '@/access/isSuperAdmin'
import { baseProcedure, createTRPCRouter } from '@/trpc/init'
import { getMembershipBusinessIds, getSessionUser } from './helpers'
import type { Where } from 'payload'

const publishedFilter: Where = {
  status: {
    equals: 'published',
  },
}

export const businessesRouter = createTRPCRouter({
  getOne: baseProcedure
    .input(
      z.object({
        slug: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const user = await getSessionUser(ctx.db)
      const membershipIds = getMembershipBusinessIds(user)
      const superAdmin = isSuperAdmin(user)

      const where: Where = {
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
          } as Where,
        ]
      } else {
        where.status = publishedFilter.status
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
      const where: Where = {}
      const user = await getSessionUser(ctx.db)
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
            } as Where,
          ]
        }
      } else {
        where.status = publishedFilter.status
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
