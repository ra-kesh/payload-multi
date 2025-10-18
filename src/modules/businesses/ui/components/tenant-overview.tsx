'use client'

import { useSuspenseQuery } from '@tanstack/react-query'

import { useTRPC } from '@/trpc/client'

interface TenantOverviewProps {
  slug: string
}

type BusinessDetails = {
  name?: string | null
  tagline?: string | null
  description?: string | null
  contact?: {
    email?: string | null
    phone?: string | null
    website?: string | null
  } | null
}

export const TenantOverview = ({ slug }: TenantOverviewProps) => {
  const trpc = useTRPC()
  const { data } = useSuspenseQuery(trpc.businesses.getOne.queryOptions({ slug }))

  const business = data as BusinessDetails | undefined

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-12">
      <div className="space-y-2">
        <h1 className="text-balance text-4xl font-semibold tracking-tight">
          {business?.name ?? 'Untitled business'}
        </h1>
        {business?.tagline && <p className="text-lg text-muted-foreground">{business.tagline}</p>}
      </div>
      {business?.description && (
        <p className="whitespace-pre-line text-base text-muted-foreground">{business.description}</p>
      )}
      {business?.contact && (
        <div className="space-y-2 rounded-lg border bg-card p-6 text-sm">
          <p className="font-semibold uppercase tracking-wide text-muted-foreground">Contact</p>
          <ul className="space-y-1">
            {business.contact.email && (
              <li>
                <span className="font-medium">Email:</span> {business.contact.email}
              </li>
            )}
            {business.contact.phone && (
              <li>
                <span className="font-medium">Phone:</span> {business.contact.phone}
              </li>
            )}
            {business.contact.website && (
              <li>
                <span className="font-medium">Website:</span>{' '}
                <a
                  href={business.contact.website}
                  rel="noreferrer"
                  target="_blank"
                  className="text-primary underline"
                >
                  {business.contact.website}
                </a>
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  )
}

