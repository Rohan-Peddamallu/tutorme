import React from "react";
import Footer from "@/components/tutorme/footer/Footer";

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Main Navbar (not logged in) */}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
