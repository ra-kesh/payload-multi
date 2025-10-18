import { cookies as getCookies } from 'next/headers'

export const generateAuthCookie = async ({
  prefix,
  value,
}: {
  prefix: string
  value: string
}) => {
  const cookies = await getCookies()

  cookies.set({
    name: `${prefix}-token`,
    value,
    httpOnly: true,
    path: '/',
    ...(process.env.NODE_ENV !== 'development' && {
      sameSite: 'none' as const,
      domain: process.env.NEXT_PUBLIC_ROOT_DOMAIN,
      secure: true,
    }),
  })
}

