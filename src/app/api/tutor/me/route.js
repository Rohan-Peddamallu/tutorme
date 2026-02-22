// API route: returns the signed-in tutor's profile, active pairings, and this week's sessions
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const response = await getBackendPermission("tutor");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    // Find the Tutor record that matches this user's email
    const tutor = await prisma.tutor.findUnique({
      where: { email: user.email },
    });

    if (!tutor) {
      return NextResponse.json(
        { error: "No tutor profile found for this account." },
        { status: 404 }
      );
    }

    // Fetch all active requests for this tutor:
    // - Confirmed/assigned pairings (tutorId)
    // - Pending acceptance requests (matchedTutorId with MATCHED/TUTOR_CONFIRMED)
    const pairings = await prisma.tutorRequest.findMany({
      where: {
        isActive: true,
        OR: [
          {
            tutorId: tutor.id,
            status: { in: ["PENDING", "TUTOR_CONFIRMED", "STUDENT_CONFIRMED", "CONFIRMED", "APPROVED"] },
          },
          {
            matchedTutorId: tutor.id,
            status: { in: ["MATCHED", "TUTOR_CONFIRMED", "STUDENT_CONFIRMED"] },
          },
        ],
      },
      include: {
        teacher: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { student: "asc" },
    });

    // This week's date range (Mon–Fri)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    friday.setHours(23, 59, 59, 999);

    // Fetch this week's sessions for this tutor
    const sessions = await prisma.tutoringSession.findMany({
      where: {
        tutorId: tutor.id,
        scheduledDate: { gte: monday, lte: friday },
      },
      orderBy: { scheduledDate: "asc" },
    });

    // Map sessions by studentEmail
    const sessionsByStudent = {};
    for (const session of sessions) {
      if (!sessionsByStudent[session.studentEmail]) {
        sessionsByStudent[session.studentEmail] = [];
      }
      sessionsByStudent[session.studentEmail].push(session);
    }

    const enrichedPairings = pairings.map((p) => ({
      id: p.id,
      studentName: p.student,
      studentEmail: p.studentEmail,
      subject: p.subject,
      status: p.status,
      tutorType: p.tutorType,
      description: p.description,
      teacherName: p.teacher?.user?.name || null,
      teacherEmail: p.teacher?.user?.email || null,
      sessionsThisWeek: sessionsByStudent[p.studentEmail] || [],
      // Pending acceptance = tutor is matchedTutor and hasn't confirmed yet
      awaitingTutorResponse: p.matchedTutorId === tutor.id && p.status === "MATCHED",
    }));

    return NextResponse.json({
      tutor: {
        id: tutor.id,
        name: tutor.name,
        email: tutor.email,
        subjects: tutor.subjects,
        goldBlockDays: tutor.goldBlockDays,
        isActive: tutor.isActive,
      },
      pairings: enrichedPairings,
      weekRange: { start: monday.toISOString(), end: friday.toISOString() },
    });
  } catch (error) {
    console.error("Error fetching tutor data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch tutor data" },
      { status: 500 }
    );
  }
}
