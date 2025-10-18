type MaybeUser = {
  roles?: string[]
  [key: string]: unknown
} | null | undefined

export const isSuperAdmin = (user?: MaybeUser) => {
  if (!user) return false

  const roles = Array.isArray(user.roles) ? user.roles : []

  return roles.includes('super-admin')
}
