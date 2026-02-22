import { prisma } from "@/lib/prisma";
import {
  confirmationEmailTemplate,
} from "@/components/utils/emailTemplate";
import GetBestMatch from "./tutorPairSystem";
import { sendEmail } from "@/hooks/email/email";

function buildAppNotificationEmail(recipientName, role, otherName, subject, appUrl) {
  const isStudent = role === "student";
  const action = isStudent
    ? "A tutor has been matched for you"
    : "You've been matched with a student";
  const cta = isStudent
    ? "Log in to accept or decline your tutor"
    : "Log in to accept or decline this student";

  return `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; background: #f9f9f9; margin: 0; padding: 0; }
    .container { max-width: 520px; margin: 40px auto; background: #fff; border-radius: 12px; border: 1px solid #e5e7eb; padding: 32px; }
    .logo { font-size: 22px; font-weight: bold; text-align: center; margin-bottom: 24px; }
    .logo span { color: #FACC14; }
    h2 { color: #111827; text-align: center; margin-bottom: 8px; }
    p { color: #374151; line-height: 1.6; }
    .detail { background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 20px 0; }
    .detail p { margin: 4px 0; }
    .btn { display: block; width: fit-content; margin: 24px auto; background: #FACC14; color: #000; font-weight: bold; padding: 12px 32px; border-radius: 8px; text-decoration: none; text-align: center; }
    .footer { text-align: center; font-size: 12px; color: #9ca3af; margin-top: 24px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">NHS <span>TutorMe</span></div>
    <h2>${action}!</h2>
    <p>Hi ${recipientName},</p>
    <p>${action}. Please log in to the TutorMe app to ${isStudent ? "accept or decline your tutor" : "accept or decline this student"}.</p>
    <div class="detail">
      <p><strong>${isStudent ? "Tutor" : "Student"}:</strong> ${otherName}</p>
      <p><strong>Subject:</strong> ${subject}</p>
    </div>
    <a href="${appUrl}" class="btn">${cta}</a>
    <div class="footer">NHS TutorMe — Franklin High School</div>
  </div>
</body>
</html>`;
}

export async function matchTutor(tutorRequest) {
  try {
    const bestMatch = await GetBestMatch(tutorRequest);
    if (!bestMatch) {
      throw new Error("No suitable tutor found");
    }

    const baseUrl = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";

    const updatedMatch = await prisma.tutorRequest.update({
      where: { id: tutorRequest.id },
      data: {
        status: "MATCHED",
        matchedTutor: {
          connect: { id: bestMatch.id },
        },
      },
      include: {
        matchedTutor: true,
        teacher: true,
        tutor: true,
      },
    });

    // Send "log in to accept" emails instead of one-time token links
    await Promise.all([
      sendEmail(
        updatedMatch.studentEmail,
        "You've been matched with a tutor — action required",
        buildAppNotificationEmail(
          updatedMatch.student,
          "student",
          updatedMatch.matchedTutor.name,
          updatedMatch.subject,
          `${baseUrl}/student/dashboard`
        )
      ),
      sendEmail(
        updatedMatch.matchedTutor.email,
        "You've been matched with a student — action required",
        buildAppNotificationEmail(
          updatedMatch.matchedTutor.name,
          "tutor",
          updatedMatch.student,
          updatedMatch.subject,
          `${baseUrl}/tutor/dashboard`
        )
      ),
    ]);

    return updatedMatch;
  } catch (error) {
    console.error("Error in matchTutor:", error);
    throw error;
  }
}

export async function approveMatch(matchId) {
  try {
    const match = await prisma.tutorRequest.findUnique({
      where: { id: matchId },
      include: { matchedTutor: true },
    });

    if (!match) {
      throw new Error("Tutor request not found");
    }

    if (!match.matchedTutor) {
      throw new Error("No matched tutor found for this request");
    }

    const existingApprovedMatch = await prisma.tutorRequest.findFirst({
      where: {
        tutorId: match.matchedTutor.id,
        status: "APPROVED",
      },
    });

    if (existingApprovedMatch) {
      throw new Error("Tutor already has an approved match");
    }

    const updatedMatch = await prisma.$transaction(async (prisma) => {
      await prisma.tutorRequest.update({
        where: { id: matchId },
        data: {
          matchedTutor: {
            disconnect: true,
          },
        },
      });

      const updatedRequest = await prisma.tutorRequest.update({
        where: { id: matchId },
        data: {
          status: "APPROVED",
          tutor: {
            connect: { id: match.matchedTutor.id },
          },
          matchedTutor: {
            disconnect: true,
          },
        },
        include: {
          tutor: true,
        },
      });

      return updatedRequest;
    });

    // Send final approval emails
    await sendEmail(
      updatedMatch.tutor.email,
      "Tutoring Session Approved - Ready to Start!",
      confirmationEmailTemplate(
        updatedMatch.tutor.name,
        "tutor",
        updatedMatch.student,
        updatedMatch.subject,
        null // No confirmation link needed for approved matches
      )
    );

    await sendEmail(
      updatedMatch.studentEmail,
      "Your Tutoring Session is Approved!",
      confirmationEmailTemplate(
        updatedMatch.student,
        "student",
        updatedMatch.tutor.name,
        updatedMatch.subject,
        null // No confirmation link needed for approved matches
      )
    );

    return updatedMatch;
  } catch (error) {
    console.error("Error in approveMatch:", error);
    throw error;
  }
}

export async function denyMatch(matchId) {
  try {
    const match = await prisma.tutorRequest.update({
      where: { id: matchId },
      data: {
        matchedTutorId: null,
        status: "PENDING",
      },
    });

    return match;
  } catch (error) {
    console.error("Error in denyMatch:", error);
    throw error;
  }
}
