"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-gray-50/50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Logo & Copyright */}
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <Link href="/" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-yellow-500" />
              <span className="text-lg font-bold text-gray-900">TutorMe</span>
            </Link>
            <p className="text-sm text-gray-500">
              © {currentYear} TutorMe. All rights reserved.
            </p>
          </div>

          {/* Legal Links */}
          <div className="flex items-center gap-6">
            <Link
              href="/legal/terms"
              className="text-sm text-gray-600 hover:text-gray-900 hover:underline underline-offset-4 transition-colors"
            >
              Terms of Service
            </Link>
            <span className="text-gray-300">|</span>
            <Link
              href="/legal/privacy"
              className="text-sm text-gray-600 hover:text-gray-900 hover:underline underline-offset-4 transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </div>

        {/* School Attribution */}
        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-xs text-gray-400">
            A tutoring management system for Franklin High School
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
