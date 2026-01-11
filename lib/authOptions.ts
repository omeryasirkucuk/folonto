import NextAuth, { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/password'

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
          scope: 'openid email profile',
        },
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          image: profile.picture,
        }
      },
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Şifre', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          })

          if (!user || !user.password) {
            return null
          }

          const isPasswordValid = await comparePassword(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            return null
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            isAdmin: user.isAdmin,
            phone: user.phone,
            phoneVerified: user.phoneVerified,
          }
        } catch (error) {
          console.error('Error during authorization:', error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        // @ts-expect-error custom fields
        token.isAdmin = user.isAdmin
        // @ts-expect-error custom fields
        token.phone = user.phone
        // @ts-expect-error custom fields
        token.phoneVerified = user.phoneVerified
      }

      // Her istekte veritabanındaki ID ile eşitle (Google ID uyuşmazlığını çözer)
      if (token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email as string },
            select: { id: true, isAdmin: true, phone: true, phoneVerified: true }
          })

          if (dbUser) {
            token.id = dbUser.id
            token.isAdmin = dbUser.isAdmin
            token.phone = dbUser.phone
            token.phoneVerified = dbUser.phoneVerified
          }
        } catch (error) {
          console.error('JWT Linkage Error:', error)
        }
      }

      if (trigger === 'update' && session) {
        token.phoneVerified = session.phoneVerified
        token.phone = session.phone
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.isAdmin = token.isAdmin as boolean
        session.user.phone = token.phone as string | null
        session.user.phoneVerified = token.phoneVerified as Date | null
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
}

const handler = NextAuth(authOptions)
export { handler as default }
