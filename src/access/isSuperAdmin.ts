export const isSuperAdmin = (user: unknown): boolean => {
  if (!user || typeof user !== 'object') {
    return false
  }

  const roles = Array.isArray((user as { roles?: unknown }).roles)
    ? ((user as { roles?: unknown }).roles as unknown[])
    : []

  return roles.includes('super-admin')
}
