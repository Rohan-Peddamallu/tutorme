// API route: tutor accepts or declines a matched request in-app
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  const response = await getBackendPermission("tutor");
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

    // Find the tutor record for this user
    const tutor = await prisma.tutor.findUnique({
      where: { email: user.email },
    });

    if (!tutor) {
      return NextResponse.json(
        { error: "No tutor profile found for this account" },
        { status: 404 }
      );
    }

    // Find the request — tutor must be the matchedTutor on it
    const request = await prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }

    if (request.matchedTutorId !== tutor.id) {
      return NextResponse.json(
        { error: "You are not the matched tutor for this request" },
        { status: 403 }
      );
    }

    if (!["MATCHED", "STUDENT_CONFIRMED"].includes(request.status)) {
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
    if (request.status === "STUDENT_CONFIRMED") {
      // Student already accepted → both confirmed
      newStatus = "CONFIRMED";
    } else {
      // Student hasn't confirmed yet
      newStatus = "TUTOR_CONFIRMED";
    }

    const updated = await prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        status: newStatus,
        // Clear tokens once both confirmed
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
    console.error("Error in tutor respond:", error);
    return NextResponse.json(
      { error: error.message || "Failed to respond to request" },
      { status: 500 }
    );
  }
}
