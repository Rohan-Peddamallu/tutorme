"use server";

import { TutorNavbarClient } from "./TutorNavbarClient";

export async function TutorNavbar({ user }) {
  return <TutorNavbarClient user={user} />;
}
