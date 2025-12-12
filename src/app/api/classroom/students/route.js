// API route to get students from a Google Classroom course
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { getCourseStudents } from "@/lib/classroom/googleClassroom";

export async function GET(req) {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  if (!courseId) {
    return NextResponse.json(
      { error: "courseId is required" },
      { status: 400 }
    );
  }

  try {
    const students = await getCourseStudents(user.id, courseId);

    // Map to simpler format
    const formattedStudents = students.map((student) => ({
      googleId: student.profile.id,
      email: student.profile.emailAddress,
      firstName: student.profile.name?.givenName || "",
      lastName: student.profile.name?.familyName || "",
      fullName: student.profile.name?.fullName || student.profile.emailAddress,
      photoUrl: student.profile.photoUrl || null,
    }));

    return NextResponse.json({ students: formattedStudents });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch students" },
      { status: 500 }
    );
  }
}
