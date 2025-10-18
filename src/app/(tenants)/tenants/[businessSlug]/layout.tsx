import type { CSSProperties, ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { TRPCError } from '@trpc/server'

import { TenantNavbar } from '@/modules/businesses/ui/components/tenant-navbar'
import { getBusinessBySlug } from '@/modules/businesses/server/getBusinessBySlug'

type LayoutProps = {
  children: ReactNode
  params: Promise<{
    businessSlug: string
  }>
}

const TenantLayout = async ({ children, params }: LayoutProps) => {
  const { businessSlug } = await params

  try {
    const business = await getBusinessBySlug(businessSlug)
    const themeStyles: CSSProperties & Record<string, string> = {}

    if (business.theme?.primaryColor) {
      themeStyles['--tenant-primary'] = business.theme.primaryColor
    }

    if (business.theme?.accentColor) {
      themeStyles['--tenant-accent'] = business.theme.accentColor
    }

    if (business.theme?.backgroundColor) {
      themeStyles['--tenant-background'] = business.theme.backgroundColor
    }

    return (
      <div className="min-h-screen bg-background text-foreground" style={themeStyles}>
        <TenantNavbar slug={business.slug} />
        <main
          className="min-h-[calc(100vh-5rem)]"
          style={
            business.theme?.backgroundColor
              ? { backgroundColor: business.theme.backgroundColor }
              : undefined
          }
        >
          {children}
        </main>
      </div>
    )
  } catch (error) {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') {
      notFound()
    }

    throw error
  }
}

export default TenantLayout
