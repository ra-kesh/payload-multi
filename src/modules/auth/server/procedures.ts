import { TRPCError } from '@trpc/server'
import { headers as getHeaders } from 'next/headers'

import { toKebabCase } from '@/utilities/toKebabCase'
import { baseProcedure, createTRPCRouter } from '@/trpc/init'

import { generateAuthCookie } from '../utils'
import { loginSchema, registerSchema } from '../schemas'

const normalizeSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

export const authRouter = createTRPCRouter({
  session: baseProcedure.query(async ({ ctx }) => {
    const headers = await getHeaders()

    return ctx.db.auth({ headers })
  }),
  register: baseProcedure.input(registerSchema).mutation(async ({ ctx, input }) => {
    const slugCandidate = input.businessSlug ?? toKebabCase(input.businessName)
    const businessSlug = normalizeSlug(slugCandidate)

    if (!businessSlug) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Unable to generate a valid slug from the business name.',
      })
    }

    const [existingBusiness, existingUser] = await Promise.all([
      ctx.db.find({
        collection: 'businesses',
        limit: 1,
        pagination: false,
        where: {
          slug: {
            equals: businessSlug,
          },
        },
      }),
      ctx.db.find({
        collection: 'users',
        limit: 1,
        pagination: false,
        where: {
          email: {
            equals: input.email,
          },
        },
      }),
    ])

    if (existingBusiness.docs[0]) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'That business slug is already in use.',
      })
    }

    if (existingUser.docs[0]) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'An account already exists for that email address.',
      })
    }

    const business = await ctx.db.create({
      collection: 'businesses',
      data: {
        name: input.businessName,
        slug: businessSlug,
        status: 'draft',
      },
    })

    await ctx.db.create({
      collection: 'users',
      data: {
        email: input.email,
        password: input.password,
        name: input.name,
        roles: ['business-owner'],
        businessMemberships: [
          {
            business: business.id,
          },
        ],
      },
    })

    const login = await ctx.db.login({
      collection: 'users',
      data: {
        email: input.email,
        password: input.password,
      },
    })

    if (!login?.token) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Failed to sign in after registration.',
      })
    }

    await generateAuthCookie({
      prefix: ctx.db.config.cookiePrefix,
      value: login.token,
    })

    return {
      user: login.user,
      business,
    }
  }),
  login: baseProcedure.input(loginSchema).mutation(async ({ ctx, input }) => {
    const data = await ctx.db.login({
      collection: 'users',
      data: {
        email: input.email,
        password: input.password,
      },
    })

    if (!data?.token) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Incorrect email or password.',
      })
    }

    await generateAuthCookie({
      prefix: ctx.db.config.cookiePrefix,
      value: data.token,
    })

    return data
  }),
})

