// API route: returns all tutor requests for the signed-in student
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const response = await getBackendPermission("student");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const requests = await prisma.tutorRequest.findMany({
      where: {
        studentEmail: { equals: user.email, mode: "insensitive" },
        isActive: true,
      },
      include: {
        tutor: {
          select: { id: true, name: true, email: true, subjects: true, goldBlockDays: true },
        },
        matchedTutor: {
          select: { id: true, name: true, email: true, subjects: true, goldBlockDays: true },
        },
        teacher: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { studentEmail: "asc" },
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

    // Fetch this week's sessions for this student
    const sessions = await prisma.tutoringSession.findMany({
      where: {
        studentEmail: { equals: user.email, mode: "insensitive" },
        scheduledDate: { gte: monday, lte: friday },
      },
      include: {
        tutor: { select: { id: true, name: true } },
      },
      orderBy: { scheduledDate: "asc" },
    });

    // Sessions are already filtered by this student's email — attach all to each request
    // (students typically have one active request per subject)
    const formatted = requests.map((r) => {
      const effectiveTutor = r.tutor || r.matchedTutor;
      return {
        id: r.id,
        subject: r.subject,
        status: r.status,
        tutorType: r.tutorType,
        description: r.description,
        teacherName: r.teacher?.user?.name || null,
        tutor: effectiveTutor
          ? {
              id: effectiveTutor.id,
              name: effectiveTutor.name,
              email: effectiveTutor.email,
              subjects: effectiveTutor.subjects,
              goldBlockDays: effectiveTutor.goldBlockDays,
            }
          : null,
        isPending: ["MATCHED", "TUTOR_CONFIRMED"].includes(r.status),
        sessionsThisWeek: sessions,
      };
    });

    return NextResponse.json({
      student: { name: user.name, email: user.email },
      requests: formatted,
      weekRange: { start: monday.toISOString(), end: friday.toISOString() },
    });
  } catch (error) {
    console.error("Error fetching student data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch student data" },
      { status: 500 }
    );
  }
}
