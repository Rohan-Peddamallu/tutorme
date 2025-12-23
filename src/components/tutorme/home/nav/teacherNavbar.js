"use server";

import { TeacherNavbarClient } from "./TeacherNavbarClient";

export async function TeacherNavbar({ user }) {
  return <TeacherNavbarClient user={user} />;
}
