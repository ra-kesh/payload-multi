import { PayloadRequest, CollectionSlug } from 'payload'

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
  posts: '/posts',
  pages: '',
}

type Props = {
  collection: keyof typeof collectionPrefixMap
  slug?: string | null
  tenant?: unknown
  req: PayloadRequest
}

const getTenantSlug = (tenant: unknown): string | undefined => {
  if (!tenant) {
    return undefined
  }

  if (typeof tenant === 'string') {
    return tenant
  }

  if (typeof tenant === 'object' && tenant !== null && 'slug' in tenant) {
    const slugValue = (tenant as { slug?: unknown }).slug

    if (typeof slugValue === 'string') {
      return slugValue
    }
  }

  return undefined
}

export const generatePreviewPath = ({ collection, slug, tenant }: Props) => {
  // Allow empty strings, e.g. for the homepage
  if (slug === undefined || slug === null) {
    return null
  }

  // Encode to support slugs with special characters
  const encodedSlug = encodeURIComponent(slug)
  const tenantSlug = getTenantSlug(tenant)

  const buildPath = (): string => {
    if (collection === 'pages') {
      if (tenantSlug) {
        if (!slug || slug === 'home') {
          return `/tenants/${tenantSlug}`
        }

        return `/tenants/${tenantSlug}/${encodedSlug}`
      }

      const prefix = collectionPrefixMap[collection] ?? ''
      return `${prefix}/${encodedSlug}`
    }

    if (collection === 'posts') {
      if (tenantSlug) {
        return `/tenants/${tenantSlug}/posts/${encodedSlug}`
      }

      return `/posts/${encodedSlug}`
    }

    const prefix = collectionPrefixMap[collection] ?? ''
    return `${prefix}/${encodedSlug}`
  }

  const encodedParams = new URLSearchParams({
    slug: encodedSlug,
    collection,
    path: buildPath(),
    previewSecret: process.env.PREVIEW_SECRET || '',
  })

  if (tenantSlug) {
    encodedParams.append('tenant', tenantSlug)
  }

  const url = `/next/preview?${encodedParams.toString()}`

  return url
}
