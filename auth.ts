import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isAllowedEmail, isAllowedGoogleProfile, normalizeEmail } from "./lib/access-policy";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google({ authorization: { params: { prompt: "select_account" } } })],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ account, profile }) {
      return isAllowedGoogleProfile(account?.provider, profile, process.env);
    },
    jwt({ token, account, profile }) {
      if (account) {
        if (!isAllowedGoogleProfile(account.provider, profile, process.env)) return null;
        // Google's immutable subject owns the data; email is only the access rule.
        token.sub = `google:${profile!.sub}`;
        token.email = normalizeEmail(profile!.email);
        token.googleEmailVerified = true;
      }
      // Revocation also applies to sessions that were issued before the change.
      if (token.googleEmailVerified !== true || !token.sub?.startsWith("google:") ||
          !isAllowedEmail(token.email, process.env)) return null;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      return session;
    },
  },
});
