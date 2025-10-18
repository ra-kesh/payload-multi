import { draftMode } from 'next/headers'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import type { Post } from '@/payload-types'
import { getSessionUser, userCanAccessBusiness } from '@/modules/businesses/server/helpers'

type Args = {
  businessId: string
  postSlug: string
}

export const getTenantPost = async ({ businessId, postSlug }: Args): Promise<Post | null> => {
  const payload = await getPayload({ config: configPromise })
  const user = await getSessionUser(payload)
  const canAccessDrafts = userCanAccessBusiness(user, businessId)
  const { isEnabled: draft } = await draftMode()

  const result = await payload.find({
    collection: 'posts',
    draft: draft || canAccessDrafts,
    depth: 2,
    limit: 1,
    overrideAccess: canAccessDrafts,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: postSlug,
          },
        },
        {
          tenant: {
            equals: businessId,
          },
        },
      ],
    },
  })

  if (!result.docs.length) {
    return null
  }

  return result.docs[0] as Post
}
