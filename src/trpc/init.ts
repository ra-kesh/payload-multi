import { initTRPC, TRPCError } from '@trpc/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import superjson from 'superjson'
import { headers as getHeaders } from 'next/headers'
import { cache } from 'react'

export const createTRPCContext = cache(async () => {
  const payload = await getPayload({ config: configPromise })

  return {
    db: payload,
  }
})

const t = initTRPC
  .context<Awaited<ReturnType<typeof createTRPCContext>>>()
  .create({
    transformer: superjson,
  })

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const baseProcedure = t.procedure

export const protectedProcedure = baseProcedure.use(async ({ ctx, next }) => {
  const headers = await getHeaders()
  const session = await ctx.db.auth({ headers })

  if (!session?.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated',
    })
  }

  return next({
    ctx: {
      ...ctx,
      session,
    },
  })
})

