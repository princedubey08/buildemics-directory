import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { authConfig } from "@/auth.config";
import { User } from "@/models/User";
import { connectDB } from "@/lib/db";
import { credentialsSchema } from "@/lib/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Google,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(values) {
        const input = credentialsSchema.safeParse(values);
        if (!input.success) return null;
        await connectDB();
        const user = await User.findOne({ email: input.data.email, provider: "credentials" }).select("+passwordHash");
        if (!user?.passwordHash || !await compare(input.data.password, user.passwordHash)) return null;
        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    signIn({ account, profile }) {
      return account?.provider !== "google" || (!!profile?.email && profile.email_verified === true);
    },
    async jwt({ token, account, user }) {
      if (!account) return token;
      token.verifiedGoogle = account.provider === "google";
      if (account.provider === "google") {
        await connectDB();
        const record = await User.findOneAndUpdate(
          { googleId: account.providerAccountId },
          { email: user.email, provider: "google" },
          { upsert: true, new: true, runValidators: true }
        );
        token.sub = record.id;
      }
      return token;
    },
  },
});
