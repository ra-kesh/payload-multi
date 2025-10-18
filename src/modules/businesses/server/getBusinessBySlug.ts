import { TRPCError } from '@trpc/server'
import { cache } from 'react'

import type { Business } from '@/payload-types'
import { caller } from '@/trpc/server'

export const getBusinessBySlug = cache(async (slug: string): Promise<Business> => {
  try {
    const business = await caller.businesses.getOne({ slug })

    return business as Business
  } catch (error) {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') {
      throw error
    }

    throw error
  }
})
