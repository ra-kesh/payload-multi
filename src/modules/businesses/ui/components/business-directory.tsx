'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Globe, Mail, Phone } from 'lucide-react'

import { useTRPC } from '@/trpc/client'

type BusinessDirectoryProps = {
  includeUnpublished?: boolean
}

type BusinessSummary = {
  id: string
  name?: string | null
  slug: string
  status?: 'draft' | 'published' | null
  tagline?: string | null
  description?: string | null
  isFeatured?: boolean | null
  logo?: {
    url?: string | null
  } | null
  coverImage?: {
    url?: string | null
  } | null
  contact?: {
    email?: string | null
    phone?: string | null
    website?: string | null
  } | null
}

const BusinessCard = ({
  business,
  showStatus,
}: {
  business: BusinessSummary
  showStatus: boolean
}) => {
  const initials = (business.name ?? business.slug).slice(0, 2).toUpperCase()

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/tenants/${business.slug}`} className="flex flex-1 flex-col">
        <div className="relative h-40 w-full overflow-hidden bg-muted">
          {business.coverImage?.url ? (
            <Image
              src={business.coverImage.url}
              alt={`${business.name ?? business.slug} cover image`}
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : business.logo?.url ? (
            <div className="flex h-full w-full items-center justify-center bg-background">
              <Image
                src={business.logo.url}
                alt={`${business.name ?? business.slug} logo`}
                width={96}
                height={96}
                className="h-24 w-24 rounded-full border bg-white object-cover shadow"
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-muted-foreground">
              {initials}
            </div>
          )}

          {business.isFeatured && (
            <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-primary/90 px-3 py-1 text-xs font-medium text-primary-foreground">
              Featured
            </span>
          )}

          {showStatus && business.status !== 'published' && (
            <span className="absolute right-4 top-4 inline-flex items-center rounded-full bg-amber-500/90 px-3 py-1 text-xs font-medium text-white">
              Draft
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold tracking-tight">{business.name ?? business.slug}</h3>
            {business.tagline && (
              <p className="text-sm text-muted-foreground">{business.tagline}</p>
            )}
          </div>
          {business.description && (
            <p className="line-clamp-3 text-sm text-muted-foreground">{business.description}</p>
          )}
          <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-primary">
            View business
          </span>
        </div>
      </Link>

      {(business.contact?.website || business.contact?.email || business.contact?.phone) && (
        <dl className="grid grid-cols-1 gap-3 border-t bg-muted/30 px-6 py-4 text-sm sm:grid-cols-3">
          {business.contact?.website && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Globe className="size-4" aria-hidden />
              <a
                href={
                  business.contact.website.startsWith('http')
                    ? business.contact.website
                    : `https://${business.contact.website}`
                }
                target="_blank"
                rel="noreferrer"
                className="truncate font-medium text-foreground hover:text-primary"
              >
                {business.contact.website.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          {business.contact?.email && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="size-4" aria-hidden />
              <a
                href={`mailto:${business.contact.email}`}
                className="truncate font-medium text-foreground hover:text-primary"
              >
                {business.contact.email}
              </a>
            </div>
          )}
          {business.contact?.phone && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-4" aria-hidden />
              <span className="font-medium text-foreground">{business.contact.phone}</span>
            </div>
          )}
        </dl>
      )}
    </article>
  )
}

export const BusinessDirectory = ({ includeUnpublished = false }: BusinessDirectoryProps) => {
  const trpc = useTRPC()

  const queryOptions = includeUnpublished
    ? trpc.businesses.listPublished.queryOptions({ includeUnpublished: true })
    : trpc.businesses.listPublished.queryOptions()

  const { data } = useSuspenseQuery(queryOptions)

  const businesses = (data as BusinessSummary[] | undefined) ?? []
  const totalBusinesses = businesses.length
  const featuredBusinesses = businesses.filter((business) => business.isFeatured)
  const publishedBusinesses = businesses.filter((business) => business.status === 'published')
  const draftCount = totalBusinesses - publishedBusinesses.length

  if (totalBusinesses === 0) {
    return (
      <section className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-20 text-center">
        <div className="space-y-3">
          <p className="inline-flex items-center justify-center rounded-full border px-4 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Business directory
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Publish your first tenant experience
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Once you add a business in the admin panel and mark it as published, it will appear here
            automatically.
          </p>
        </div>
      </section>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-20">
      <section className="space-y-8 text-center">
        <div className="space-y-4">
          <p className="inline-flex items-center justify-center rounded-full border px-4 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Business directory
          </p>
          <div className="space-y-3">
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Discover businesses across your network
            </h1>
            <p className="mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg">
              Browse live tenant storefronts to see how each brand customizes the multi-tenant
              experience. Click through to view the full site for every business.
            </p>
          </div>
        </div>

        <dl className="mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card px-6 py-4 text-left shadow-sm">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Businesses</dt>
            <dd className="mt-1 text-3xl font-semibold">{totalBusinesses}</dd>
          </div>
          <div className="rounded-2xl border bg-card px-6 py-4 text-left shadow-sm">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Published</dt>
            <dd className="mt-1 text-3xl font-semibold">{publishedBusinesses.length}</dd>
          </div>
          <div className="rounded-2xl border bg-card px-6 py-4 text-left shadow-sm">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Featured</dt>
            <dd className="mt-1 text-3xl font-semibold">{featuredBusinesses.length}</dd>
            {includeUnpublished && draftCount > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                {draftCount} draft{draftCount === 1 ? '' : 's'} hidden from visitors
              </p>
            )}
          </div>
        </dl>
      </section>

      {featuredBusinesses.length > 0 && (
        <section className="space-y-6">
          <header className="flex flex-col gap-2 text-center sm:text-left">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Spotlight businesses
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              These listings showcase tenants that have been curated by the network.
            </p>
          </header>
          <div className="grid gap-6 md:grid-cols-2">
            {featuredBusinesses.map((business) => (
              <BusinessCard
                key={business.id}
                business={business}
                showStatus={includeUnpublished}
              />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-6">
        <header className="flex flex-col gap-2 text-center sm:text-left">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">All businesses</h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Explore every published tenant presence and jump into the full experience.
          </p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          {businesses.map((business) => (
            <BusinessCard
              key={business.id}
              business={business}
              showStatus={includeUnpublished}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

