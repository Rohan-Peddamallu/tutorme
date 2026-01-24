// Google Classroom API utilities
// Uses OAuth tokens stored by NextAuth to access Google Classroom API

import { prisma } from "@/lib/prisma";

const CLASSROOM_API_BASE = "https://classroom.googleapis.com/v1";

/**
 * Get the Google OAuth account for a user
 */
export async function getGoogleAccount(userId) {
  const account = await prisma.account.findFirst({
    where: {
      userId: userId,
      provider: "google",
    },
  });
  return account;
}

/**
 * Check if account has Classroom API scopes
 */
function hasClassroomScopes(account) {
  const requiredScopes = [
    "classroom.courses.readonly",
    "classroom.rosters.readonly",
  ];

  const accountScopes = account.scope || "";
  return requiredScopes.every((scope) => accountScopes.includes(scope));
}

/**
 * Construct student email from their name
 * Format: firstname.lastname@franklinsabers.org
 */
function constructStudentEmail(firstName, lastName) {
  if (!firstName || !lastName) {
    return null;
  }
  
  // Normalize: lowercase, remove special characters, trim whitespace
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

/**
 * Refresh the access token if it's expired
 */
export async function refreshAccessToken(account) {
  // Check if we have Classroom scopes
  if (!hasClassroomScopes(account)) {
    console.log("Account scopes:", account.scope);
    throw new Error(
      "Google Classroom permissions not granted. Please sign out completely and sign in again to grant Classroom access."
    );
  }

  if (!account.refresh_token) {
    throw new Error(
      "No refresh token available. Please sign out completely and sign in again."
    );
  }

  // Check if token is expired (with 5 minute buffer)
  const expiresAt = account.expires_at ? account.expires_at * 1000 : 0;
  const isExpired = Date.now() > expiresAt - 5 * 60 * 1000;

  if (!isExpired && account.access_token) {
    return account.access_token;
  }

  console.log("Refreshing access token...");

  // Refresh the token
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: process.env.AUTH_GOOGLE_ID,
      client_secret: process.env.AUTH_GOOGLE_SECRET,
      grant_type: "refresh_token",
      refresh_token: account.refresh_token,
    }),
  });

  const tokens = await response.json();

  if (!response.ok) {
    console.error("Token refresh error:", tokens);
    // If refresh token is invalid, user needs to re-authenticate
    if (tokens.error === "invalid_grant" || tokens.error === "invalid_token") {
      throw new Error(
        "Your session has expired. Please sign out and sign in again."
      );
    }
    throw new Error(
      tokens.error_description || "Failed to refresh access token"
    );
  }

  // Update the token in the database
  await prisma.account.update({
    where: { id: account.id },
    data: {
      access_token: tokens.access_token,
      expires_at: Math.floor(Date.now() / 1000 + tokens.expires_in),
    },
  });

  console.log("Access token refreshed successfully");
  return tokens.access_token;
}

/**
 * Make an authenticated request to the Google Classroom API
 */
async function classroomFetch(accessToken, endpoint) {
  const response = await fetch(`${CLASSROOM_API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    console.error("Classroom API error:", error);
    throw new Error(
      error.error?.message || "Google Classroom API request failed"
    );
  }

  return response.json();
}

/**
 * Get all courses for the authenticated teacher
 */
export async function getCourses(userId) {
  const account = await getGoogleAccount(userId);
  if (!account) {
    throw new Error("Google account not found. Please sign in with Google.");
  }

  const accessToken = await refreshAccessToken(account);

  // Get courses where user is a teacher
  const data = await classroomFetch(
    accessToken,
    "/courses?teacherId=me&courseStates=ACTIVE"
  );

  return data.courses || [];
}

/**
 * Get students from a specific course
 */
export async function getCourseStudents(userId, courseId) {
  const account = await getGoogleAccount(userId);
  if (!account) {
    throw new Error("Google account not found. Please sign in with Google.");
  }

  const accessToken = await refreshAccessToken(account);

  // Get students enrolled in the course
  let allStudents = [];
  let pageToken = null;

  do {
    const endpoint = `/courses/${courseId}/students${
      pageToken ? `?pageToken=${pageToken}` : ""
    }`;
    const data = await classroomFetch(accessToken, endpoint);

    if (data.students) {
      allStudents = allStudents.concat(data.students);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return allStudents;
}

/**
 * Sync students from a Google Classroom course to the database
 */
export async function syncCourseStudents(userId, courseId, courseName) {
  const students = await getCourseStudents(userId, courseId);

  // Get teacher record
  const teacher = await prisma.teacher.findUnique({
    where: { userId: userId },
  });

  if (!teacher) {
    throw new Error("Teacher record not found");
  }

  const syncedStudents = [];

  for (const student of students) {
    const profile = student.profile;
    const firstName = profile.name?.givenName || "";
    const lastName = profile.name?.familyName || "";
    
    // Construct email from name (firstname.lastname@franklinsabers.org)
    const constructedEmail = constructStudentEmail(firstName, lastName);
    
    // Skip if we can't construct a valid email
    if (!constructedEmail) {
      console.log(`Skipping student - unable to construct email for: ${profile.name?.fullName || profile.id}`);
      continue;
    }

    const studentData = {
      googleId: profile.id,
      email: constructedEmail,
      firstName: firstName,
      lastName: lastName,
      fullName: profile.name?.fullName || `${firstName} ${lastName}`,
      photoUrl: profile.photoUrl || null,
      courseId: courseId,
      courseName: courseName,
      lastSyncedAt: new Date(),
    };

    // Upsert the student
    const upsertedStudent = await prisma.classroomStudent.upsert({
      where: {
        teacherId_googleId_courseId: {
          teacherId: teacher.id,
          googleId: profile.id,
          courseId: courseId,
        },
      },
      update: studentData,
      create: {
        ...studentData,
        teacherId: teacher.id,
      },
    });

    syncedStudents.push(upsertedStudent);
  }

  return syncedStudents;
}

/**
 * Get all synced students for a teacher
 */
export async function getSyncedStudents(teacherId, courseId = null) {
  const where = { teacherId };
  if (courseId) {
    where.courseId = courseId;
  }

  return prisma.classroomStudent.findMany({
    where,
    orderBy: [{ courseName: "asc" }, { lastName: "asc" }, { firstName: "asc" }],
  });
}
