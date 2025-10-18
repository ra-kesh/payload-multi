import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getBusinessBySlug } from '@/modules/businesses/server/getBusinessBySlug'
import { listTenantPosts } from '@/modules/posts/server/listTenantPosts'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{
    businessSlug: string
  }>
}

const TenantPostsIndex = async ({ params }: PageProps) => {
  const { businessSlug } = await params

  let business

  try {
    business = await getBusinessBySlug(businessSlug)
  } catch {
    notFound()
  }

  const posts = await listTenantPosts({
    businessId: business.id,
    limit: 24,
  })

  return (
    <section className="container space-y-10 py-16">
      <header className="space-y-2 text-center">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">
          {business.name}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">Stories &amp; updates</h1>
        <p className="text-muted-foreground">
          {posts.length > 0
            ? 'Read the latest highlights from this business.'
            : 'No posts have been published yet.'}
        </p>
      </header>

      {posts.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col rounded-xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {new Date(post.publishedAt ?? post.createdAt ?? Date.now()).toLocaleDateString()}
                </p>
                <h2 className="text-2xl font-semibold tracking-tight">
                  <Link href={`/tenants/${business.slug}/posts/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
              </div>
              {post.meta?.description && (
                <p className="mt-4 line-clamp-3 text-sm text-muted-foreground">{post.meta.description}</p>
              )}
              <Link
                href={`/tenants/${business.slug}/posts/${post.slug}`}
                className="mt-6 text-sm font-medium text-primary hover:underline"
              >
                Read more
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default TenantPostsIndex

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  try {
    const { businessSlug } = await params
    const business = await getBusinessBySlug(businessSlug)

    return {
      title: `${business.name ?? business.slug} posts`,
      description: `Latest updates from ${business.name ?? business.slug}.`,
    }
  } catch {
    return {}
  }
}
