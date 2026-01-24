// API route to check if user has Google Classroom permissions
import { NextResponse } from "next/server";
import { getBackendPermission } from "@/lib/auth/roles";
import { getGoogleAccount } from "@/lib/classroom/googleClassroom";

export async function GET() {
  const response = await getBackendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  try {
    const account = await getGoogleAccount(user.id);

    if (!account) {
      return NextResponse.json({
        hasPermissions: false,
        message: "Google account not linked. Please sign in with Google.",
      });
    }

    // Check for required scopes (no longer need classroom.profile.emails)
    const requiredScopes = [
      "classroom.courses.readonly",
      "classroom.rosters.readonly",
    ];

    const accountScopes = account.scope || "";
    const hasAllScopes = requiredScopes.every((scope) =>
      accountScopes.includes(scope)
    );

    const hasRefreshToken = !!account.refresh_token;

    return NextResponse.json({
      hasPermissions: hasAllScopes && hasRefreshToken,
      hasScopes: hasAllScopes,
      hasRefreshToken: hasRefreshToken,
      scopes: accountScopes,
      message: !hasAllScopes
        ? "Google Classroom permissions not granted. Please sign out and sign in again."
        : !hasRefreshToken
        ? "Refresh token missing. Please sign out and sign in again."
        : "All permissions granted.",
    });
  } catch (error) {
    console.error("Error checking permissions:", error);
    return NextResponse.json(
      { error: error.message || "Failed to check permissions" },
      { status: 500 }
    );
  }
}
