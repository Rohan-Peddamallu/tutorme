import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/tutorme/footer/Footer";

export const metadata = {
  title: "Privacy Policy | TutorMe",
  description: "Privacy Policy for TutorMe tutoring platform",
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Back Link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Privacy Policy
            </h1>
            <p className="text-gray-500">
              Last updated:{" "}
              {new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                1. Introduction
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                TutorMe ("we," "our," or "the Service") is committed to
                protecting the privacy of our users. This Privacy Policy
                explains how we collect, use, disclose, and safeguard your
                information when you use our tutoring management platform.
              </p>
              <p className="text-gray-600 leading-relaxed">
                This Service is designed for use within Franklin High School and
                complies with applicable student privacy laws, including FERPA
                (Family Educational Rights and Privacy Act).
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                2. Information We Collect
              </h2>

              <h3 className="text-xl font-medium text-gray-800 mb-3 mt-6">
                2.1 Information from Google Sign-In
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                When you sign in using Google, we collect:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
                <li>Name and email address</li>
                <li>Profile picture (if available)</li>
                <li>Google account identifier</li>
              </ul>

              <h3 className="text-xl font-medium text-gray-800 mb-3 mt-6">
                2.2 Information from Google Classroom
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                If you authorize Google Classroom integration, we may collect:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
                <li>Course names and identifiers</li>
                <li>Student names and email addresses within your courses</li>
                <li>Student profile pictures (if available)</li>
              </ul>

              <h3 className="text-xl font-medium text-gray-800 mb-3 mt-6">
                2.3 Information You Provide
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                We collect information you voluntarily provide, including:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  Tutor request details (student name, subject, preferences)
                </li>
                <li>Teacher profile information (classes taught)</li>
                <li>Tutor information (subjects, availability)</li>
                <li>Tutoring session notes and feedback</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                3. How We Use Your Information
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We use the collected information to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Facilitate tutor-student matching and coordination</li>
                <li>Manage and schedule tutoring sessions</li>
                <li>
                  Enable teachers to request tutoring services for their
                  students
                </li>
                <li>Send notifications about tutoring requests and sessions</li>
                <li>Maintain records for school administration purposes</li>
                <li>Improve and optimize the Service</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                4. Information Sharing
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We share information only as follows:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  <strong>Within the School:</strong> Information is shared
                  among teachers, tutors, and administrators as necessary for
                  tutoring coordination
                </li>
                <li>
                  <strong>With Students:</strong> Limited information is shared
                  with students to confirm tutoring arrangements
                </li>
                <li>
                  <strong>Legal Requirements:</strong> We may disclose
                  information if required by law or to protect rights and safety
                </li>
              </ul>
              <p className="text-gray-600 leading-relaxed mt-4">
                We do not sell, rent, or share your personal information with
                third parties for marketing purposes.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                5. Data Security
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We implement appropriate security measures to protect your
                information:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Secure authentication through Google OAuth</li>
                <li>Encrypted data transmission (HTTPS)</li>
                <li>Role-based access controls</li>
                <li>Secure database storage with encryption</li>
                <li>Regular security reviews and updates</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                6. Data Retention
              </h2>
              <p className="text-gray-600 leading-relaxed">
                We retain your information for as long as necessary to provide
                the Service and fulfill the purposes described in this policy.
                Tutoring records may be retained for the duration of a student's
                enrollment plus a reasonable period thereafter for
                administrative purposes. You may request deletion of your data
                by contacting the school administration.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                7. Your Rights
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                You have the right to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Access your personal information stored in the Service</li>
                <li>Request correction of inaccurate information</li>
                <li>
                  Request deletion of your data (subject to legal retention
                  requirements)
                </li>
                <li>Revoke Google Classroom access at any time</li>
                <li>Opt out of non-essential communications</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                8. Children's Privacy
              </h2>
              <p className="text-gray-600 leading-relaxed">
                The Service is used within an educational context with
                appropriate parental/guardian consent obtained by the school. We
                collect only information necessary for the educational purposes
                of the tutoring program. Parents or guardians may contact the
                school administration to review, request deletion, or refuse
                further collection of their child's information.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                9. Third-Party Services
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                The Service integrates with the following third-party services:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  <strong>Google Sign-In:</strong> For authentication (governed
                  by Google's Privacy Policy)
                </li>
                <li>
                  <strong>Google Classroom API:</strong> For importing student
                  information (with your authorization)
                </li>
                <li>
                  <strong>Vercel:</strong> For hosting (governed by Vercel's
                  Privacy Policy)
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                10. Changes to This Policy
              </h2>
              <p className="text-gray-600 leading-relaxed">
                We may update this Privacy Policy from time to time. We will
                notify users of any material changes by posting the new policy
                on this page with an updated "Last updated" date. Your continued
                use of the Service after any changes constitutes acceptance of
                the updated policy.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                11. Contact Us
              </h2>
              <p className="text-gray-600 leading-relaxed">
                If you have questions or concerns about this Privacy Policy or
                our data practices, please contact the school administration or
                the TutorMe support team.
              </p>
            </section>
          </div>

          {/* Navigation */}
          <div className="mt-12 pt-8 border-t flex justify-between items-center">
            <Link
              href="/legal/terms"
              className="text-yellow-600 hover:text-yellow-700 font-medium"
            >
              ← Terms of Service
            </Link>
            <Link
              href="/"
              className="text-yellow-600 hover:text-yellow-700 font-medium"
            >
              Back to Home →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
