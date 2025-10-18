import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'

import { isSuperAdmin } from '@/access/isSuperAdmin'
import configPromise from '@payload-config'

import { BusinessDirectory } from '@/modules/businesses/ui/components/business-directory'
import { getQueryClient, trpc } from '@/trpc/server'

export const dynamic = 'force-dynamic'

const Page = async () => {
  const queryClient = getQueryClient()
  const payload = await getPayload({ config: configPromise })

  let includeUnpublished = false

  try {
    const headers = await getHeaders()
    const session = await payload.auth({ headers })

    const user = session?.user as
      | {
          roles?: string[]
          businessMemberships?:
            | {
                business?: string | { id?: string | null } | null
              }[]
            | null
        }
      | undefined

    if (user) {
      const hasMemberships = Array.isArray(user.businessMemberships) && user.businessMemberships.length > 0

      includeUnpublished = isSuperAdmin(user) || hasMemberships
    }
  } catch (_error) {
    includeUnpublished = false
  }

  const queryOptions = includeUnpublished
    ? trpc.businesses.listPublished.queryOptions({ includeUnpublished: true })
    : trpc.businesses.listPublished.queryOptions()

  await queryClient.prefetchQuery(queryOptions)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <BusinessDirectory includeUnpublished={includeUnpublished} />
    </HydrationBoundary>
  )
}

export default Page
