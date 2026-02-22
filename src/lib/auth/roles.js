import { isLoggedIn } from "./validate";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

export async function getBackendPermission(app = "") {
  const response = await isLoggedIn();
  if (!response.isValid) {
    console.log("Backend permission check failed: Not logged in");
    return {
      isValid: false,
      error: NextResponse.json({ error: "Not logged in" }, { status: 401 }),
    };
  }
  const user = response.user;
  console.log("Backend permission check for app:", app, "User role:", user?.role);

  if (app === "admin") {
    return user?.role === "admin"
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: NextResponse.json({ error: "Unauthorized - Admin only" }, { status: 401 }),
        };
  } else if (app === "teacher") {
    return user?.role && ["teacher", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: NextResponse.json({ error: "Unauthorized - Teacher only" }, { status: 401 }),
        };
  } else if (app === "student") {
    return user?.role && ["student", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: NextResponse.json({ error: "Unauthorized - Student only" }, { status: 401 }),
        };
  } else if (app === "tutor") {
    return user?.role && ["tutor", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: NextResponse.json({ error: "Unauthorized - Tutor only" }, { status: 401 }),
        };
  } else {
    return {
      isValid: true,
      user: user,
    };
  }
}

export async function getFrontendPermission(app = "") {
  const response = await isLoggedIn();
  if (!response.isValid) {
    console.log("Frontend permission check failed: Not logged in");
    return {
      isValid: false,
      error: redirect("/auth/login"),
    };
  }
  const user = response.user;
  console.log("Frontend permission check for app:", app, "User role:", user?.role);

  if (app === "admin") {
    return user?.role === "admin"
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: redirect("/unauthorized"),
        };
  } else if (app === "teacher") {
    return user?.role && ["teacher", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: redirect("/unauthorized"),
        };
  } else if (app === "student") {
    return user?.role && ["student", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: redirect("/unauthorized"),
        };
  } else if (app === "tutor") {
    return user?.role && ["tutor", "admin"].includes(user.role)
      ? { isValid: true, user: user }
      : {
          isValid: false,
          error: redirect("/unauthorized"),
        };
  } else {
    return {
      isValid: true,
      user: user,
    };
  }
}

export function getApp(user) {
  console.log(user);
  if (!user || !user.role) {
    return "/unauthorized";
  }
  if (user.role === "admin") {
    return "/admin/tutor-requests";
  } else if (user.role === "teacher") {
    return "/teacher/tutor-requests";
  } else if (user.role === "student") {
    return "/student/dashboard";
  } else if (user.role === "tutor") {
    return "/tutor/dashboard";
  } else {
    return "/unauthorized";
  }
}
