import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import type { Where } from 'payload'

import configPromise from '@payload-config'
import type { Post } from '@/payload-types'
import { getSessionUser, userCanAccessBusiness } from '@/modules/businesses/server/helpers'

type Args = {
  businessId: string
  excludeSlug?: string
  limit?: number
}

export const listTenantPosts = async ({
  businessId,
  excludeSlug,
  limit = 10,
}: Args): Promise<Post[]> => {
  const payload = await getPayload({ config: configPromise })
  const user = await getSessionUser(payload)
  const canAccessDrafts = userCanAccessBusiness(user, businessId)
  const { isEnabled: draft } = await draftMode()

  const where: Where = {
    tenant: {
      equals: businessId,
    },
  }

  if (excludeSlug) {
    where.slug = {
      not_equals: excludeSlug,
    }
  }

  const result = await payload.find({
    collection: 'posts',
    draft: draft || canAccessDrafts,
    depth: 1,
    limit,
    overrideAccess: canAccessDrafts,
    pagination: false,
    sort: '-publishedAt',
    where,
  })

  return result.docs as Post[]
}
