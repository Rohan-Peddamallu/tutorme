// API route to get available tutors for teachers
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;

  try {
    const { searchParams } = new URL(req.url);
    const subject = searchParams.get("subject");

    const where = { isActive: true };

    // If subject specified, filter tutors who teach that subject
    if (subject) {
      where.subjects = { has: subject };
    }

    const tutors = await prisma.tutor.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        subjects: true,
        goldBlockDays: true,
        // Include count of active requests
        _count: {
          select: {
            assignedRequests: {
              where: { status: { in: ["PENDING", "MATCHED", "CONFIRMED"] } },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    // Format response with workload info
    const formattedTutors = tutors.map((tutor) => ({
      id: tutor.id,
      name: tutor.name,
      email: tutor.email,
      subjects: tutor.subjects,
      goldBlockDays: tutor.goldBlockDays,
      activeRequests: tutor._count.assignedRequests,
    }));

    return NextResponse.json({ tutors: formattedTutors });
  } catch (error) {
    console.error("Error fetching tutors:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch tutors" },
      { status: 500 }
    );
  }
}
