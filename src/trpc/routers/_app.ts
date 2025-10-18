import { createTRPCRouter } from '@/trpc/init'

import { authRouter } from '@/modules/auth/server/procedures'
import { businessesRouter } from '@/modules/businesses/server/procedures'

export const appRouter = createTRPCRouter({
  auth: authRouter,
  businesses: businessesRouter,
})

export type AppRouter = typeof appRouter

