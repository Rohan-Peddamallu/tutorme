"use server";

import React from "react";
import { TeacherNavbar } from "@/components/tutorme/home/nav/teacherNavbar";
import ProfileChecker from "@/components/tutorme/teacher/ProfileChecker";
import Footer from "@/components/tutorme/footer/Footer";

import { getFrontendPermission } from "@/lib/auth/roles";

async function Layout({ children }) {
  const response = await getFrontendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Teacher Navbar (logged in through auth) */}
      <TeacherNavbar user={user} />
      <main className="flex-1">
        <ProfileChecker>{children}</ProfileChecker>
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
