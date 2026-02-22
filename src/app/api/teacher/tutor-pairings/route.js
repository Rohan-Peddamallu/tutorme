// API route to get tutor pairings (matched/confirmed requests) for the teacher
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: user.id },
    });

    if (!teacher) {
      return NextResponse.json(
        { error: "Teacher record not found" },
        { status: 404 }
      );
    }

    // Fetch all matched or confirmed requests for this teacher
    const pairings = await prisma.tutorRequest.findMany({
      where: {
        teacherId: teacher.id,
        status: { in: ["MATCHED", "CONFIRMED"] },
        isActive: true,
      },
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            email: true,
            subjects: true,
            goldBlockDays: true,
          },
        },
        matchedTutor: {
          select: {
            id: true,
            name: true,
            email: true,
            subjects: true,
            goldBlockDays: true,
          },
        },
      },
      orderBy: { student: "asc" },
    });

    // Get this week's date range
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon ... 6=Sat
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    friday.setHours(23, 59, 59, 999);

    // Gather student emails from pairings
    const studentEmails = pairings.map((p) => p.studentEmail);

    // Fetch this week's tutoring sessions for these students
    const sessions = await prisma.tutoringSession.findMany({
      where: {
        studentEmail: { in: studentEmails },
        scheduledDate: { gte: monday, lte: friday },
      },
      include: {
        tutor: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { scheduledDate: "asc" },
    });

    // Map sessions by studentEmail for quick lookup
    const sessionsByStudent = {};
    for (const session of sessions) {
      if (!sessionsByStudent[session.studentEmail]) {
        sessionsByStudent[session.studentEmail] = [];
      }
      sessionsByStudent[session.studentEmail].push(session);
    }

    // Build enriched pairings with this week's sessions
    const enrichedPairings = pairings.map((pairing) => {
      const effectiveTutor = pairing.tutor || pairing.matchedTutor;
      return {
        id: pairing.id,
        studentName: pairing.student,
        studentEmail: pairing.studentEmail,
        subject: pairing.subject,
        status: pairing.status,
        tutorType: pairing.tutorType,
        tutor: effectiveTutor
          ? {
              id: effectiveTutor.id,
              name: effectiveTutor.name,
              email: effectiveTutor.email,
              subjects: effectiveTutor.subjects,
              goldBlockDays: effectiveTutor.goldBlockDays,
            }
          : null,
        sessionsThisWeek: sessionsByStudent[pairing.studentEmail] || [],
      };
    });

    return NextResponse.json({
      pairings: enrichedPairings,
      weekRange: { start: monday.toISOString(), end: friday.toISOString() },
    });
  } catch (error) {
    console.error("Error fetching tutor pairings:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch tutor pairings" },
      { status: 500 }
    );
  }
}
