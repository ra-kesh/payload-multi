import type { ReactNode } from 'react'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'

import { TenantNavbar, TenantNavbarSkeleton } from '@/modules/businesses/ui/components/tenant-navbar'
import { getQueryClient, trpc } from '@/trpc/server'

interface LayoutProps {
  children: ReactNode
  params: Promise<{
    businessSlug: string
  }>
}

const Layout = async ({ children, params }: LayoutProps) => {
  const { businessSlug } = await params

  const queryClient = getQueryClient()
  const queryOptions = trpc.businesses.getOne.queryOptions({
    slug: businessSlug,
  })

  await queryClient.prefetchQuery(queryOptions)

  return (
    <div className="min-h-screen bg-muted/20">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<TenantNavbarSkeleton />}>
          <TenantNavbar slug={businessSlug} />
        </Suspense>
        <main>{children}</main>
      </HydrationBoundary>
    </div>
  )
}

export default Layout

