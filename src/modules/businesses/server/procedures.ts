import { TRPCError } from '@trpc/server'
import { z } from 'zod'

import { baseProcedure, createTRPCRouter } from '@/trpc/init'

const publishedFilter = {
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
      const result = await ctx.db.find({
        collection: 'businesses',
        depth: 1,
        pagination: false,
        limit: 1,
        where: {
          slug: {
            equals: input.slug,
          },
          ...publishedFilter,
        },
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
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {
        ...publishedFilter,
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
