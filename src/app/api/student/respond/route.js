// API route: student accepts or declines a matched request in-app
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  const response = await getBackendPermission("student");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const { requestId, action } = await req.json();

    if (!requestId || !["accept", "decline"].includes(action)) {
      return NextResponse.json(
        { error: "requestId and action ('accept' or 'decline') are required" },
        { status: 400 }
      );
    }

    // Find the request — must belong to this student's email
    const request = await prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (request.studentEmail.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json(
        { error: "This request does not belong to your account" },
        { status: 403 }
      );
    }

    if (!["MATCHED", "TUTOR_CONFIRMED"].includes(request.status)) {
      return NextResponse.json(
        {
          error: `Cannot respond to a request with status '${request.status}'`,
        },
        { status: 400 }
      );
    }

    if (action === "decline") {
      // Reset to PENDING, remove matchedTutor, clear tokens
      await prisma.tutorRequest.update({
        where: { id: requestId },
        data: {
          status: "PENDING",
          matchedTutorId: null,
          studentToken: null,
          tutorToken: null,
        },
      });
      return NextResponse.json({ message: "Request declined", status: "PENDING" });
    }

    // action === "accept"
    let newStatus;
    if (request.status === "TUTOR_CONFIRMED") {
      // Tutor already accepted → both confirmed
      newStatus = "CONFIRMED";
    } else {
      // Tutor hasn't confirmed yet
      newStatus = "STUDENT_CONFIRMED";
    }

    const updated = await prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        status: newStatus,
        ...(newStatus === "CONFIRMED" && {
          studentToken: null,
          tutorToken: null,
        }),
      },
    });

    return NextResponse.json({
      message: "Request accepted",
      status: updated.status,
    });
  } catch (error) {
    console.error("Error in student respond:", error);
    return NextResponse.json(
      { error: error.message || "Failed to respond to request" },
      { status: 500 }
    );
  }
}
