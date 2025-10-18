'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSuspenseQuery } from '@tanstack/react-query'

import { useTRPC } from '@/trpc/client'

type BusinessSummary = {
  id: string
  name?: string | null
  slug: string
  tagline?: string | null
  description?: string | null
  logo?: {
    url?: string | null
  } | null
}

export const BusinessDirectory = () => {
  const trpc = useTRPC()
  const { data } = useSuspenseQuery(trpc.businesses.listPublished.queryOptions())

  const businesses = data as BusinessSummary[] | undefined

  if (!businesses || businesses.length === 0) {
    return (
      <section className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-16 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Business directory</h1>
          <p className="text-muted-foreground">
            Businesses you publish will appear here. Once you create your first business site, it will
            show up in this list automatically.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-5xl flex-col gap-8 px-4 py-16">
      <header className="space-y-3 text-center">
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Discover businesses across your network
        </h1>
        <p className="text-muted-foreground">
          Explore published business sites. Each profile links to its tenant experience.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {businesses.map((business) => (
          <article
            key={business.id}
            className="group flex h-full flex-col justify-between rounded-xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Link href={`/tenants/${business.slug}`} className="flex flex-1 flex-col gap-4 p-6">
              <div className="flex items-center gap-4">
                {business.logo?.url ? (
                  <Image
                    src={business.logo.url}
                    alt={`${business.name ?? business.slug} logo`}
                    width={64}
                    height={64}
                    className="size-16 rounded-full border bg-white object-cover"
                  />
                ) : (
                  <div className="flex size-16 items-center justify-center rounded-full border bg-muted text-lg font-semibold">
                    {(business.name ?? business.slug).slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-semibold">{business.name ?? business.slug}</h2>
                  {business.tagline && (
                    <p className="text-sm text-muted-foreground">{business.tagline}</p>
                  )}
                </div>
              </div>
              {business.description && (
                <p className="line-clamp-3 text-sm text-muted-foreground">{business.description}</p>
              )}
              <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-primary">
                View business
              </span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

