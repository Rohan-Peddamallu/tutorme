// API route to get students from a Google Classroom course
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { getCourseStudents } from "@/lib/classroom/googleClassroom";

/**
 * Construct student email from their name
 * Format: firstname.lastname@franklinsabers.org
 */
function constructStudentEmail(firstName, lastName) {
  if (!firstName || !lastName) {
    return null;
  }

  const normalizedFirst = firstName
    .toLowerCase()
    .trim()
    .replace(/[^a-z]/g, "");
  const normalizedLast = lastName
    .toLowerCase()
    .trim()
    .replace(/[^a-z]/g, "");

  if (!normalizedFirst || !normalizedLast) {
    return null;
  }

  return `${normalizedFirst}.${normalizedLast}@franklinsabers.org`;
}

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

    // Map to simpler format with constructed email
    const formattedStudents = students
      .map((student) => {
        const firstName = student.profile.name?.givenName || "";
        const lastName = student.profile.name?.familyName || "";
        const email = constructStudentEmail(firstName, lastName);

        return {
          googleId: student.profile.id,
          email: email,
          firstName: firstName,
          lastName: lastName,
          fullName:
            student.profile.name?.fullName || `${firstName} ${lastName}`,
          photoUrl: student.profile.photoUrl || null,
        };
      })
      .filter((student) => student.email !== null);

    return NextResponse.json({ students: formattedStudents });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch students" },
      { status: 500 }
    );
  }
}
