import React from "react";
import { StudentNavbar } from "@/components/tutorme/home/nav/studentNavbar";
import Footer from "@/components/tutorme/footer/Footer";
import { getFrontendPermission } from "@/lib/auth/roles";

async function Layout({ children }) {
  const response = await getFrontendPermission("student");
  if (!response.isValid) return response.error;
  const user = response.user;

  return (
    <div className="min-h-screen flex flex-col">
      <StudentNavbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
