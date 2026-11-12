import type { NextAuthOptions, Session } from 'next-auth';
import { getServerSession } from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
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
      if (account) token.ownerId = account.providerAccountId;
      return token;
    },
    async session({ session, token }) {
      (session as OwnerSession).ownerId =
        typeof token.ownerId === 'string' ? token.ownerId : undefined;
      return session;
    },
  },
};
type OwnerSession = Session & { ownerId?: string };
export async function isOwner() {
  if (!authConfigured()) return false;
  const session = (await getServerSession(authOptions)) as OwnerSession | null;
  return Boolean(session?.ownerId && session.ownerId === process.env.ADMIN_GITHUB_ID);
}
export async function requireOwner() {
  if (!(await isOwner())) throw new Error('Unauthorized');
}
