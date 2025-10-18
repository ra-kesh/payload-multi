import { dehydrate, HydrationBoundary } from '@tanstack/react-query'

import { BusinessDirectory } from '@/modules/businesses/ui/components/business-directory'
import { getQueryClient, trpc } from '@/trpc/server'

export const dynamic = 'force-dynamic'

const Page = async () => {
  const queryClient = getQueryClient()

  const queryOptions = trpc.businesses.listPublished.queryOptions()
  await queryClient.prefetchQuery(queryOptions)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <BusinessDirectory />
    </HydrationBoundary>
  )
}

export default Page
