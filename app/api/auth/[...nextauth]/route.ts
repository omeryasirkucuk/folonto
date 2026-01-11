import NextAuth, { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/password'

const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile", // Email ve profil bilgileri için scope
        }
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          image: profile.picture, // Google profil fotoğrafı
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
            email: user.email,
            name: user.name,
            image: user.image,
          }
        } catch (error) {
          console.error('Authorize error:', error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          })

          if (!existingUser) {
            const userName = user.name || user.email.split('@')[0]
            await prisma.user.create({
              data: {
                email: user.email,
                name: userName,
                image: user.image || null, // Google profil fotoğrafı
                emailVerified: new Date(), // Google ile giriş yapanların email'i zaten doğrulanmış
                // phoneVerified null kalacak, telefon doğrulama sayfasına yönlendirilecek
              },
            })
          } else {
            // Mevcut kullanıcı için email doğrulamasını ve profil fotoğrafını güncelle
            const updateData: any = {}
            if (!existingUser.emailVerified) {
              updateData.emailVerified = new Date()
            }
            // Profil fotoğrafını her zaman güncelle (Google'dan gelen en güncel fotoğraf)
            if (user.image) {
              updateData.image = user.image
            }
            // İsim güncellemesi (eğer değişmişse)
            if (user.name && user.name !== existingUser.name) {
              updateData.name = user.name
            }
            
            if (Object.keys(updateData).length > 0) {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: updateData,
              })
            }
          }
        } catch (error) {
          console.error('SignIn callback error:', error)
          return false
        }
      }
      return true
    },
    async session({ session, token }) {
      if (session.user?.email) {
        try {
          const user = await prisma.user.findUnique({
            where: { email: session.user.email },
          })
          if (user) {
            session.user.id = user.id
            session.user.name = user.name
            session.user.image = user.image
            // Telefon doğrulaması kontrolü için ek bilgi
            session.user.phoneVerified = user.phoneVerified
            session.user.phone = user.phone
            // Admin yetkisi
            session.user.isAdmin = user.isAdmin || false
            // Token'a da ekle (middleware için)
            token.phoneVerified = user.phoneVerified
            token.phone = user.phone
            token.isAdmin = user.isAdmin || false
          }
        } catch (error) {
          console.error('Session callback error:', error)
        }
      }
      return session
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
      }
      // Session güncellendiğinde token'ı güncelle
      if (trigger === 'update' && session) {
        token.phoneVerified = session.phoneVerified
        token.phone = session.phone
      }
      return token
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

export { handler as GET, handler as POST }
