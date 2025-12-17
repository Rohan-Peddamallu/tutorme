"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="bg-[#f7f7f7] min-h-screen">
      {/* Header */}
      <header className="px-6 sm:px-10 md:px-20 py-6 flex items-center justify-between">
        <h1 className="text-xl font-medium">
          <span className="text-black">NHS</span>{" "}
          <span className="text-yellow-text">TutorMe</span>
        </h1>
        <Link href="/auth/login">
          <Button variant="outline" className="rounded-full px-6">
            Sign In
          </Button>
        </Link>
      </header>

      {/* Hero */}
      <section className="px-6 sm:px-10 md:px-20 pt-16 md:pt-24 pb-20">
        <div className="max-w-4xl">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium leading-tight mb-8">
            Peer tutoring
            <br />
            for <span className="text-yellow-text">Franklin</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-xl mb-10">
            A tutoring program connecting NHS tutors with students who need
            academic support.
          </p>
          <Link href="/auth/login">
            <Button className="h-12 px-8 text-base">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* About */}
      <section className="px-6 sm:px-10 md:px-20 py-20 bg-white">
        <div className="max-w-3xl">
          <h3 className="text-sm font-medium text-yellow-text uppercase tracking-wider mb-4">
            About TutorMe
          </h3>
          <p className="text-2xl sm:text-3xl font-medium leading-relaxed text-gray-900 mb-6">
            TutorMe is a tutoring management system for Franklin High School
            that connects students with National Honor Society tutors during
            Gold Block.
          </p>
          <p className="text-gray-600 text-lg">
            Teachers submit requests for students who need help. Our system
            matches them with qualified peer tutors based on subject and
            availability.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 sm:px-10 md:px-20 py-20">
        <h3 className="text-sm font-medium text-yellow-text uppercase tracking-wider mb-12">
          How it works
        </h3>
        <div className="grid md:grid-cols-3 gap-12 md:gap-8">
          <div>
            <span className="text-5xl font-medium text-gray-200 mb-4 block">
              01
            </span>
            <h4 className="text-xl font-medium mb-3">Request</h4>
            <p className="text-gray-600">
              Teachers submit tutoring requests for students who need academic
              support.
            </p>
          </div>
          <div>
            <span className="text-5xl font-medium text-gray-200 mb-4 block">
              02
            </span>
            <h4 className="text-xl font-medium mb-3">Match</h4>
            <p className="text-gray-600">
              The system pairs students with NHS tutors based on subject and
              schedule.
            </p>
          </div>
          <div>
            <span className="text-5xl font-medium text-gray-200 mb-4 block">
              03
            </span>
            <h4 className="text-xl font-medium mb-3">Tutor</h4>
            <p className="text-gray-600">
              Matched pairs meet during Gold Block for personalized tutoring
              sessions.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 sm:px-10 md:px-20 py-20 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h3 className="text-2xl sm:text-3xl font-medium mb-2">
              Ready to get started?
            </h3>
            <p className="text-gray-600">
              Sign in with your school Google account.
            </p>
          </div>
          <Link href="/auth/login">
            <Button className="h-12 px-8 text-base">
              Sign In
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
