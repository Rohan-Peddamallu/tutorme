// API route to sync students from Google Classroom to database
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import {
  syncCourseStudents,
  getSyncedStudents,
} from "@/lib/classroom/googleClassroom";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const { courseId, courseName } = await req.json();

    if (!courseId || !courseName) {
      return NextResponse.json(
        { error: "courseId and courseName are required" },
        { status: 400 }
      );
    }

    const syncedStudents = await syncCourseStudents(
      user.id,
      courseId,
      courseName
    );

    return NextResponse.json({
      message: `Successfully synced ${syncedStudents.length} students`,
      count: syncedStudents.length,
      students: syncedStudents,
    });
  } catch (error) {
    console.error("Error syncing students:", error);
    return NextResponse.json(
      { error: error.message || "Failed to sync students" },
      { status: 500 }
    );
  }
}

// GET synced students for the teacher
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

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    const students = await getSyncedStudents(teacher.id, courseId);

    // Group students by course
    const studentsByCourse = students.reduce((acc, student) => {
      if (!acc[student.courseId]) {
        acc[student.courseId] = {
          courseId: student.courseId,
          courseName: student.courseName,
          students: [],
        };
      }
      acc[student.courseId].students.push(student);
      return acc;
    }, {});

    return NextResponse.json({
      students,
      studentsByCourse: Object.values(studentsByCourse),
    });
  } catch (error) {
    console.error("Error fetching synced students:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch synced students" },
      { status: 500 }
    );
  }
}
