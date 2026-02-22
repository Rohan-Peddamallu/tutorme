import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

// Admin List
const adminEmailList = [
  // "keith.decker@franklin.k12.wi.us",
  "ghumankm@gmail.com",
  "rohanpeddamallu@gmail.com",
];

const teachersEmailList = [
  "kanwarmehtab.ghuman@franklinsabers.org",
  "rohan.peddamallu@franklinsabers.org",
];

const studentsEmailList = [
  "kanwarmehtab.ghuman@franklinsabers.org",
  "shamit.surana@franklinsabers.org",
  "mcdabg1236@gmail.com",
];

function getUserRole(email) {
  if (adminEmailList.includes(email)) return "admin";
  if (email.endsWith("franklin.k12.wi.us")) return "teacher";
  // All franklinsabers.org emails default to student;
  // the signIn event will upgrade to "tutor" if they're in the Tutor table
  if (email.endsWith("@franklinsabers.org")) return "student";

  return "unauthorized";
}

export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          scope: [
            "openid",
            "email",
            "profile",
            "https://www.googleapis.com/auth/classroom.courses.readonly",
            "https://www.googleapis.com/auth/classroom.rosters.readonly",
          ].join(" "),
          access_type: "offline",
          prompt: "consent", // Force consent to get refresh token
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Update the account with fresh tokens on every sign in
      if (account && user) {
        try {
          const existingAccount = await prisma.account.findFirst({
            where: {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          });

          if (existingAccount) {
            // Update existing account with new tokens
            await prisma.account.update({
              where: { id: existingAccount.id },
              data: {
                access_token: account.access_token,
                refresh_token:
                  account.refresh_token || existingAccount.refresh_token,
                expires_at: account.expires_at,
                token_type: account.token_type,
                scope: account.scope,
                id_token: account.id_token,
              },
            });
            console.log("Updated account tokens for user:", user.email);
          }
        } catch (error) {
          console.error("Error updating account tokens:", error);
        }
      }
      return true;
    },
    session({ session, user }) {
      if (session?.user && user) {
        session.user.role = user.role;

        console.log(
          "Session callback - Setting role:",
          user.role,
          "for user:",
          user.email
        );
      } else {
        console.log("Session callback - Missing session or user", {
          hasSession: !!session,
          hasUser: !!user,
        });
      }
      return session;
    },
  },
  events: {
    async signIn({ user, isNewUser }) {
      try {
        // Always check and update role, not just for new users
        const currentUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        let determinedRole = getUserRole(user.email);

        // For franklinsabers.org emails (defaulted to "student"), check if
        // they're actually a tutor — tutors take priority over students.
        if (
          determinedRole === "student" ||
          determinedRole === "unauthorized"
        ) {
          const tutorRecord = await prisma.tutor.findUnique({
            where: { email: user.email },
          });
          if (tutorRecord) {
            determinedRole = "tutor";
            console.log("Detected tutor role for user:", user.email);
          }
        }

        // Update role if it's different or user is new
        if (
          !currentUser?.role ||
          currentUser.role !== determinedRole ||
          isNewUser
        ) {
          await prisma.user.update({
            where: { email: user.email },
            data: { role: determinedRole },
          });
          user.role = determinedRole;
        } else {
          user.role = currentUser.role;
        }

        // Create teacher record for teachers and admins
        if (user.role === "teacher" || user.role === "admin") {
          const teacher = await prisma.teacher.findUnique({
            where: { userId: user.id },
          });

          if (!teacher) {
            await prisma.teacher.create({
              data: {
                userId: user.id,
                isProfileComplete: false,
              },
            });
            console.log("Created teacher record for user:", user.email);
          }
        }
      } catch (error) {
        console.error("Error in signIn event:", error);
      }
      return;
    },
  },
  pages: {
    signIn: "/auth/login/",
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (used for check email message)
    // newUser: '/auth/new-user' // New users will be directed here on first sign in (leave the property out if not of interest)
  },
});
