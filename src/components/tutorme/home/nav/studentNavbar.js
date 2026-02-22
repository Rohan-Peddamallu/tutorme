"use server";

import { StudentNavbarClient } from "./StudentNavbarClient";

export async function StudentNavbar({ user }) {
  return <StudentNavbarClient user={user} />;
}
