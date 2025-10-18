import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getBusinessBySlug } from '@/modules/businesses/server/getBusinessBySlug'
import { getTenantPost } from '@/modules/posts/server/getTenantPost'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{
    businessSlug: string
    slug?: string
  }>
}

const TenantPostPage = async ({ params }: PageProps) => {
  const { businessSlug, slug = '' } = await params
  const decodedSlug = decodeURIComponent(slug)

  let business

  try {
    business = await getBusinessBySlug(businessSlug)
  } catch {
    notFound()
  }

  const post = await getTenantPost({
    businessId: business.id,
    postSlug: decodedSlug,
  })

  const url = `/tenants/${business.slug}/posts/${decodedSlug}`

  if (!post) {
    return <PayloadRedirects url={url} />
  }

  const { isEnabled: draft } = await draftMode()

  return (
    <article className="pb-16">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <PostHero post={post} />

      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          <RichText className="mx-auto max-w-[48rem]" data={post.content} enableGutter={false} />
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="col-span-3 col-start-1 mt-12 grid-rows-[2fr] max-w-[52rem] lg:grid lg:grid-cols-subgrid"
              docs={post.relatedPosts.filter((related) => typeof related === 'object')}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export default TenantPostPage

export const generateMetadata = async ({
  params,
}: PageProps): Promise<Metadata> => {
  try {
    const { businessSlug, slug = '' } = await params
    const decodedSlug = decodeURIComponent(slug)
    const business = await getBusinessBySlug(businessSlug)
    const post = await getTenantPost({
      businessId: business.id,
      postSlug: decodedSlug,
    })

    return generateMeta({ doc: post })
  } catch {
    return {}
  }
}
