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
    const body = await req.json();

    // Support both single course and bulk course sync
    const courses = body.courses || [
      { courseId: body.courseId, courseName: body.courseName },
    ];

    if (!courses || courses.length === 0) {
      return NextResponse.json(
        { error: "At least one course is required" },
        { status: 400 }
      );
    }

    let totalSynced = 0;
    const results = [];

    for (const course of courses) {
      if (!course.courseId || !course.courseName) continue;

      try {
        const syncedStudents = await syncCourseStudents(
          user.id,
          course.courseId,
          course.courseName
        );
        totalSynced += syncedStudents.length;
        results.push({
          courseId: course.courseId,
          courseName: course.courseName,
          count: syncedStudents.length,
          success: true,
        });
      } catch (err) {
        results.push({
          courseId: course.courseId,
          courseName: course.courseName,
          error: err.message,
          success: false,
        });
      }
    }

    return NextResponse.json({
      message: `Successfully synced ${totalSynced} students from ${
        results.filter((r) => r.success).length
      } courses`,
      totalCount: totalSynced,
      results,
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

export async function DELETE(req) {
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
    let courseId = searchParams.get("courseId");

    if (!courseId) {
      try {
        const body = await req.json();
        courseId = body?.courseId || null;
      } catch (error) {
        courseId = null;
      }
    }

    if (!courseId) {
      return NextResponse.json(
        { error: "courseId is required to delete a class" },
        { status: 400 }
      );
    }

    const deleted = await prisma.classroomStudent.deleteMany({
      where: {
        teacherId: teacher.id,
        courseId,
      },
    });

    return NextResponse.json({
      message: "Class deleted successfully",
      removedStudents: deleted.count,
    });
  } catch (error) {
    console.error("Error deleting class:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete class" },
      { status: 500 }
    );
  }
}
