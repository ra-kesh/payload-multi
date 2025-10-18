import { headers as getHeaders } from 'next/headers'
import type { Payload } from 'payload'

import { isSuperAdmin } from '@/access/isSuperAdmin'
import type { User } from '@/payload-types'

export const getSessionUser = async (payload: Payload): Promise<User | undefined> => {
  try {
    const headers = await getHeaders()
    const session = await payload.auth({ headers })

    return session?.user as User | undefined
  } catch (_error) {
    return undefined
  }
}

export const getMembershipBusinessIds = (user?: User | null) => {
  if (!user?.businessMemberships?.length) {
    return new Set<string>()
  }

  return user.businessMemberships.reduce((ids, membership) => {
    const business = membership?.business

    if (typeof business === 'string') {
      ids.add(business)
      return ids
    }

    if (business && typeof business === 'object' && 'id' in business && typeof business.id === 'string') {
      ids.add(business.id)
    }

    return ids
  }, new Set<string>())
}

export const userCanAccessBusiness = (user: User | undefined, businessId: string): boolean => {
  if (!businessId) {
    return false
  }

  if (isSuperAdmin(user)) {
    return true
  }

  const memberships = getMembershipBusinessIds(user)

  return memberships.has(businessId)
}
