import { TenantOverview } from '@/modules/businesses/ui/components/tenant-overview'

interface PageProps {
  params: Promise<{
    businessSlug: string
  }>
}

const Page = async ({ params }: PageProps) => {
  const { businessSlug } = await params

  return (
    <div className="bg-background">
      <TenantOverview slug={businessSlug} />
    </div>
  )
}

export default Page

