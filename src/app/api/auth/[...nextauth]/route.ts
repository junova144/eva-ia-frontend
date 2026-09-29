import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt' },
  callbacks: {
    // El backend valida este id_token directo contra los certificados de
    // Google — es el mismo token, no uno nuevo. Sin este callback, NextAuth
    // lo descarta después del login y nunca queda disponible del lado del cliente.
    async jwt({ token, account }) {
      if (account?.id_token) {
        token.googleIdToken = account.id_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.googleIdToken = token.googleIdToken;
      return session;
    },
  },
});

export { handler as GET, handler as POST };
