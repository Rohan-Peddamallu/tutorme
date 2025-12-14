// API route to get existing tutor requests for teacher's students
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

    // Get all requests for this teacher
    const requests = await prisma.tutorRequest.findMany({
      where: { teacherId: teacher.id },
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            email: true,
            subjects: true,
          },
        },
        matchedTutor: {
          select: {
            id: true,
            name: true,
            email: true,
            subjects: true,
          },
        },
      },
      orderBy: { studentEmail: "asc" },
    });

    // Create a map of student email to their requests
    const studentRequestMap = {};
    for (const request of requests) {
      if (!studentRequestMap[request.studentEmail]) {
        studentRequestMap[request.studentEmail] = [];
      }
      studentRequestMap[request.studentEmail].push({
        id: request.id,
        subject: request.subject,
        status: request.status,
        tutorType: request.tutorType,
        tutor: request.tutor,
        matchedTutor: request.matchedTutor,
        isActive: request.isActive,
      });
    }

    return NextResponse.json({
      requests,
      studentRequestMap,
    });
  } catch (error) {
    console.error("Error fetching student requests:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch student requests" },
      { status: 500 }
    );
  }
}
