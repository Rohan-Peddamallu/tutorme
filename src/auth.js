import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

// Admin List
const adminEmailList = [
  "popguy1029@gmail.com",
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
const studentsEmailList = ["rohan.peddamallu@franklinsabers.org"];

const studentsEmailList = [
  "kanwarmehtab.ghuman@franklinsabers.org",
  "shamit.surana@franklinsabers.org",
  "mcdabg1236@gmail.com",
  "rohan.peddamallu@franklinsabers.org",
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
      // Only update the role if the user doesn't already have a role
      if (!isNewUser) return;
      user.role = getUserRole(user.email); // Implement this function based on your logic

      // Persist the role in the database
      await prisma.user.update({
        where: { email: user.email },
        data: { role: user.role },
      });

      if (user.role == "teacher" || user.role == "admin") {
        let teacher = await prisma.teacher.findUnique({
          where: { userId: user.id },
        });

        if (!teacher) {
          teacher = await prisma.teacher.create({ data: { userId: user.id } });
        }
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
