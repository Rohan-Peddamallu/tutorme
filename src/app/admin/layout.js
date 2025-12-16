"use server";

import React from "react";
import { AdminNavbar } from "@/components/tutorme/home/nav/adminNavbar";
import Footer from "@/components/tutorme/footer/Footer";

import { getFrontendPermission } from "@/lib/auth/roles";

async function Layout({ children }) {
  const response = await getFrontendPermission("teacher");
  if (!response.isValid) return response.error;
  const user = response.user;

  return (
    <div className="min-h-screen flex flex-col">
      <AdminNavbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
