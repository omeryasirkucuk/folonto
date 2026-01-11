import 'next-auth'
import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      phone?: string | null
      phoneVerified?: Date | null
      isAdmin?: boolean
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    phone?: string | null
    phoneVerified?: Date | null
    isAdmin?: boolean
  }
}

