import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

const adminEmailList = [
  // "keith.decker@franklin.k12.wi.us",
  "ghumankm@gmail.com",
  "heyanantraj@gmail.com",
  "ameen.almousa@franklinsabers.org",
  "rohanpeddamallu@gmail.com",
];

const teachersEmailList = [
  "shamit.surana@gmail.com",
  "kanwarmehtab.ghuman@franklinsabers.org",
  "anant.raj@franklinsabers.org",
  "ameenalmousa0@gmail.com",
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
  if (studentsEmailList.includes(email)) return "student";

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
    }),
  ],
  callbacks: {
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

        const determinedRole = getUserRole(user.email);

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
