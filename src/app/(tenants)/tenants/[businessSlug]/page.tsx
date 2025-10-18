import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { TenantOverview } from '@/modules/businesses/ui/components/tenant-overview'
import { getBusinessBySlug } from '@/modules/businesses/server/getBusinessBySlug'
import { getTenantPage } from '@/modules/pages/server/getTenantPage'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { generateMeta } from '@/utilities/generateMeta'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{
    businessSlug: string
  }>
}

const TenantHomePage = async ({ params }: PageProps) => {
  const { businessSlug } = await params

  let business

  try {
    business = await getBusinessBySlug(businessSlug)
  } catch {
    notFound()
  }

  const page = await getTenantPage({
    businessId: business.id,
    pageSlug: 'home',
  })

  const { isEnabled: draft } = await draftMode()

  if (!page) {
    return (
      <div className="bg-background">
        <TenantOverview slug={business.slug} />
      </div>
    )
  }

  const { hero, layout } = page
  const url = `/tenants/${business.slug}`

  return (
    <article className="pb-24">
      {draft && <LivePreviewListener />}
      <PayloadRedirects disableNotFound url={url} />
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export default TenantHomePage

export const generateMetadata = async ({
  params,
}: PageProps): Promise<Metadata> => {
  try {
    const { businessSlug } = await params
    const business = await getBusinessBySlug(businessSlug)
    const page = await getTenantPage({
      businessId: business.id,
      pageSlug: 'home',
    })

    return generateMeta({ doc: page })
  } catch {
    return {}
  }
}
