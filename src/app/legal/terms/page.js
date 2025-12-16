import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/tutorme/footer/Footer";

export const metadata = {
  title: "Terms of Service | TutorMe",
  description: "Terms of Service for TutorMe tutoring platform",
};

export default function TermsOfService() {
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
              Terms of Service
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
                1. Acceptance of Terms
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                By accessing and using TutorMe ("the Service"), you accept and
                agree to be bound by these Terms of Service. If you do not agree
                to these terms, please do not use the Service.
              </p>
              <p className="text-gray-600 leading-relaxed">
                TutorMe is a tutoring management platform designed for
                educational institutions, specifically Franklin High School. The
                Service facilitates connections between teachers, students, and
                tutors for academic support purposes.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                2. Eligibility
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                The Service is intended for use by:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Teachers and staff members of Franklin High School</li>
                <li>Students enrolled at Franklin High School</li>
                <li>Authorized tutors approved by the school administration</li>
                <li>School administrators with appropriate credentials</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                3. User Accounts
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                To use certain features of the Service, you must sign in using
                your Google account associated with your school email address.
                You are responsible for:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  Maintaining the confidentiality of your account credentials
                </li>
                <li>All activities that occur under your account</li>
                <li>
                  Notifying administrators immediately of any unauthorized use
                </li>
                <li>
                  Ensuring your account information is accurate and up-to-date
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                4. Acceptable Use
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                When using the Service, you agree to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  Use the Service only for its intended educational purposes
                </li>
                <li>
                  Provide accurate information when creating tutor requests
                </li>
                <li>Respect the privacy and rights of other users</li>
                <li>
                  Not attempt to access accounts or data belonging to others
                </li>
                <li>Not interfere with or disrupt the Service</li>
                <li>
                  Comply with all applicable school policies and regulations
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                5. Google Classroom Integration
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                The Service may integrate with Google Classroom to import
                student information. By using this feature, you acknowledge
                that:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>
                  You have appropriate authorization to access and use Google
                  Classroom data
                </li>
                <li>
                  Student information imported will be used solely for tutoring
                  coordination
                </li>
                <li>
                  The Service will only access data necessary for its
                  functionality
                </li>
                <li>
                  You can revoke Google Classroom access at any time through
                  your Google account settings
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                6. Intellectual Property
              </h2>
              <p className="text-gray-600 leading-relaxed">
                The Service and its original content, features, and
                functionality are owned by the TutorMe development team and are
                protected by applicable intellectual property laws. You may not
                copy, modify, distribute, or create derivative works without
                express written permission.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                7. Disclaimer of Warranties
              </h2>
              <p className="text-gray-600 leading-relaxed">
                The Service is provided "as is" and "as available" without
                warranties of any kind, either express or implied. We do not
                guarantee that the Service will be uninterrupted, secure, or
                error-free. Use of the Service is at your own risk.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                8. Limitation of Liability
              </h2>
              <p className="text-gray-600 leading-relaxed">
                To the fullest extent permitted by law, TutorMe and its
                developers shall not be liable for any indirect, incidental,
                special, consequential, or punitive damages resulting from your
                use or inability to use the Service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                9. Changes to Terms
              </h2>
              <p className="text-gray-600 leading-relaxed">
                We reserve the right to modify these Terms at any time. Changes
                will be effective immediately upon posting. Your continued use
                of the Service after any changes constitutes acceptance of the
                new Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                10. Contact Information
              </h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about these Terms of Service, please
                contact the school administration or the TutorMe support team.
              </p>
            </section>
          </div>

          {/* Navigation */}
          <div className="mt-12 pt-8 border-t flex justify-between items-center">
            <Link
              href="/"
              className="text-yellow-600 hover:text-yellow-700 font-medium"
            >
              ← Back to Home
            </Link>
            <Link
              href="/legal/privacy"
              className="text-yellow-600 hover:text-yellow-700 font-medium"
            >
              Privacy Policy →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
