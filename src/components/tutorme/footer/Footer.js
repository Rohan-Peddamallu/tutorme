"use client";

import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo & Copyright */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-900">
            <span className="text-black">NHS</span>{" "}
            <span className="text-yellow-500">TutorMe</span>
          </span>
          <span className="text-sm text-gray-500">
            © {currentYear} All rights reserved
          </span>
        </div>

        {/* Legal Links */}
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/legal/terms"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Terms of Service
          </Link>
          <Link
            href="/legal/privacy"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
