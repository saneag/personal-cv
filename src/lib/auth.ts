import type { NextAuthOptions, Session } from 'next-auth';
import { getServerSession } from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import { isSessionRevoked } from './session-revocation';
export function authConfigured() {
  return Boolean(
    process.env.NEXTAUTH_SECRET &&
    process.env.GITHUB_CLIENT_ID &&
    process.env.GITHUB_CLIENT_SECRET &&
    process.env.ADMIN_GITHUB_ID,
  );
}
export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      authorization: { params: { scope: 'read:user' } },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/admin', error: '/admin' },
  callbacks: {
    async signIn({ account }) {
      return (
        authConfigured() &&
        account?.provider === 'github' &&
        account.providerAccountId === process.env.ADMIN_GITHUB_ID
      );
    },
    async jwt({ token, account }) {
      if (account) {
        token.ownerId = account.providerAccountId;
        token.accessToken = account.access_token;
        token.issuedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      (session as OwnerSession).ownerId =
        typeof token.ownerId === 'string' ? token.ownerId : undefined;
      (session as OwnerSession).issuedAt =
        typeof token.issuedAt === 'number' ? token.issuedAt : undefined;
      return session;
    },
  },
};
type OwnerSession = Session & { ownerId?: string; issuedAt?: number };
export async function isOwner() {
  if (!authConfigured()) return false;
  const session = (await getServerSession(authOptions)) as OwnerSession | null;
  if (!session?.ownerId || session.ownerId !== process.env.ADMIN_GITHUB_ID) return false;
  return !(await isSessionRevoked(session.issuedAt));
}
export async function requireOwner() {
  if (!(await isOwner())) throw new Error('Unauthorized');
}
