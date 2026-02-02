import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { createTutorRequestSchema } from "@/lib/forms/schemas";
import { validateForm } from "@/lib/forms/helpers";
import { getBackendPermission } from "@/lib/auth/roles";

function buildStudentName(data) {
  if (data.studentName && data.studentName.trim()) {
    return data.studentName.trim();
  }
  const first = data.studentFirstName?.trim();
  const last = data.studentLastName?.trim();
  return [first, last].filter(Boolean).join(" ").trim();
}

function isSchoolDomain(email) {
  return email?.toLowerCase().endsWith("@franklinsabers.org");
}

export async function POST(req) {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  const data = await req.json();
  console.log("Request data:", data);
  console.log("User:", user);

  const validation = validateForm(createTutorRequestSchema, data);
  if (!validation.isValid) return validation.error;

  const studentName = buildStudentName(data);
  if (!studentName) {
    return NextResponse.json(
      { error: "Student name is required" },
      { status: 400 }
    );
  }

  const studentEmail = data.studentEmail?.trim();
  if (!studentEmail) {
    return NextResponse.json(
      { error: "Student email is required" },
      { status: 400 }
    );
  }

  if (!isSchoolDomain(studentEmail)) {
    return NextResponse.json(
      { error: "Student email must be a franklinsabers.org address" },
      { status: 400 }
    );
  }

  let teacher = await prisma.teacher.findUnique({ where: { userId: user.id } });
  console.log("Teacher:", teacher);

  const tutorRequest = await prisma.tutorRequest.create({
    data: {
      student: studentName,
      studentEmail,
      subject: data.subject,
      genderPref: "N", // Default to no preference
      preferredTimes: data.preferredTimes
        ? JSON.stringify(data.preferredTimes)
        : null,
      gradeLevel: null, // Removed from form
      description: data.description || null,
      tutorType: data.tutorType || null,
      teacherId: teacher.id,
    },
  });

  return NextResponse.json({ message: "Request created successfully" });
}
