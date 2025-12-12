// API route to get teacher's Google Classroom courses
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { getCourses } from "@/lib/classroom/googleClassroom";

export async function GET() {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const courses = await getCourses(user.id);

    // Map to simpler format
    const formattedCourses = courses.map((course) => ({
      id: course.id,
      name: course.name,
      section: course.section || null,
      descriptionHeading: course.descriptionHeading || null,
      room: course.room || null,
      enrollmentCode: course.enrollmentCode || null,
    }));

    return NextResponse.json({ courses: formattedCourses });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
