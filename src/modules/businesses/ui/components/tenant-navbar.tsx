'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSuspenseQuery } from '@tanstack/react-query'

import { useTRPC } from '@/trpc/client'

interface TenantNavbarProps {
  slug: string
}

type BusinessDetails = {
  name?: string | null
  slug: string
  logo?: {
    url?: string | null
  } | null
}

export const TenantNavbar = ({ slug }: TenantNavbarProps) => {
  const trpc = useTRPC()
  const { data } = useSuspenseQuery(trpc.businesses.getOne.queryOptions({ slug }))

  const business = data as BusinessDetails | undefined

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-20 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href={`/tenants/${business?.slug ?? slug}`} className="flex items-center gap-3">
          {business?.logo?.url ? (
            <Image
              src={business.logo.url}
              alt={`${business.name ?? business?.slug ?? slug} logo`}
              width={40}
              height={40}
              className="size-10 rounded-full border bg-white object-cover"
            />
          ) : (
            <div className="flex size-10 items-center justify-center rounded-full border bg-muted font-semibold uppercase">
              {(business?.name ?? business?.slug ?? slug).slice(0, 2)}
            </div>
          )}
          <div>
            <p className="text-lg font-semibold leading-none">
              {business?.name ?? business?.slug ?? slug}
            </p>
            <p className="text-xs text-muted-foreground">Powered by Payload multi-tenant</p>
          </div>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link
            className="rounded-full border px-4 py-2 text-primary transition hover:bg-primary hover:text-primary-foreground"
            href={`/tenants/${business?.slug ?? slug}/posts`}
          >
            Posts
          </Link>
          <Link
            className="rounded-full border px-4 py-2 text-primary transition hover:bg-primary hover:text-primary-foreground"
            href="/"
          >
            Directory
          </Link>
        </nav>
      </div>
    </header>
  )
}

export const TenantNavbarSkeleton = () => {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-20 max-w-5xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <div className="size-10 animate-pulse rounded-full bg-muted" />
          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
      </div>
    </header>
  )
}
