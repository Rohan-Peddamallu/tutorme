"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Loader2,
  Users,
  RefreshCw,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import {
  preferredTimesOptionsNew,
  tutorTypeOptions,
  subjectsOptions,
} from "@/components/utils/common";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button as NextUIButton,
  useDisclosure,
} from "@nextui-org/react";
import { FormDropDownInput } from "@/components/tutorme/inputs/FormDropDownInput";
import { FormDropDownInputWithIcons } from "@/components/tutorme/inputs/FormDropDownInputWithIcons";
import { FormInput } from "@/components/tutorme/inputs/FormInput";
import { FormMultiSelectInput } from "@/components/tutorme/inputs/FormMultiSelectInput";
import { FormTextarea } from "@/components/tutorme/inputs/FormTextarea";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { BsExclamationCircle } from "react-icons/bs";
import { cn } from "@/lib/utils";

import { zodResolver } from "@hookform/resolvers/zod";
import { createTutorRequestSchema } from "@/lib/forms/schemas";

const CreateRequest = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [submittedData, setSubmittedData] = useState(null);
  const [teacherClasses, setTeacherClasses] = useState([]);
  const [filteredSubjectOptions, setFilteredSubjectOptions] = useState([]);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const router = useRouter();

  // Google Classroom state
  const [classroomCourses, setClassroomCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [syncedStudents, setSyncedStudents] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [syncingStudents, setSyncingStudents] = useState(false);
  const [classroomError, setClassroomError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [classroomPermissions, setClassroomPermissions] = useState(null);
  const [needsReauth, setNeedsReauth] = useState(false);
  const {
    isOpen: isClassroomOpen,
    onOpen: onClassroomOpen,
    onOpenChange: onClassroomOpenChange,
  } = useDisclosure();

  const defaultValues = {
    studentFirstName: "",
    studentLastName: "",
    studentEmail: "",
    subject: "",
    preferredTimes: [],
    description: "",
    tutorType: "",
  };

  const form = useForm({
    resolver: zodResolver(createTutorRequestSchema),
    defaultValues,
  });

  useEffect(() => {
    fetchTeacherProfile();
    fetchSyncedStudents();
    checkClassroomPermissions();
  }, []);

  const checkClassroomPermissions = async () => {
    try {
      const response = await fetch("/api/classroom/check-permissions");
      if (response.ok) {
        const data = await response.json();
        setClassroomPermissions(data);
        setNeedsReauth(!data.hasPermissions);
      }
    } catch (err) {
      console.error("Error checking classroom permissions:", err);
    }
  };

  const handleReauthenticate = async () => {
    // Sign out and redirect to login to get new permissions
    await signOut({ callbackUrl: "/auth/login" });
  };

  const fetchTeacherProfile = async () => {
    try {
      const response = await fetch("/api/teacher/profile");
      if (response.ok) {
        const data = await response.json();
        if (data.classes) {
          const classes = JSON.parse(data.classes);
          setTeacherClasses(classes);

          // Filter subject options based on teacher's classes
          const filtered = subjectsOptions
            .map((group) => {
              const filteredOptions = group.options.filter((option) =>
                classes.includes(option.value)
              );
              return {
                ...group,
                options: filteredOptions,
              };
            })
            .filter((group) => group.options.length > 0);

          setFilteredSubjectOptions(filtered);
        }
      }
    } catch (err) {
      console.error("Error fetching teacher profile:", err);
    }
  };

  const fetchSyncedStudents = async () => {
    try {
      const response = await fetch("/api/classroom/sync");
      if (response.ok) {
        const data = await response.json();
        setSyncedStudents(data.studentsByCourse || []);
      }
    } catch (err) {
      console.error("Error fetching synced students:", err);
    }
  };

  const fetchClassroomCourses = async () => {
    setLoadingCourses(true);
    setClassroomError("");
    try {
      const response = await fetch("/api/classroom/courses");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch courses");
      }

      setClassroomCourses(data.courses || []);
    } catch (err) {
      console.error("Error fetching classroom courses:", err);
      setClassroomError(err.message);
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchCourseStudents = async (courseId) => {
    setLoadingStudents(true);
    setClassroomError("");
    try {
      const response = await fetch(
        `/api/classroom/students?courseId=${courseId}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch students");
      }

      setCourseStudents(data.students || []);
    } catch (err) {
      console.error("Error fetching course students:", err);
      setClassroomError(err.message);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleSyncCourse = async (course) => {
    setSyncingStudents(true);
    setClassroomError("");
    try {
      const response = await fetch("/api/classroom/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          courseName: course.name,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to sync students");
      }

      // Refresh synced students
      await fetchSyncedStudents();

      // Show success message
      alert(`Successfully synced ${data.count} students from ${course.name}`);
    } catch (err) {
      console.error("Error syncing students:", err);
      setClassroomError(err.message);
    } finally {
      setSyncingStudents(false);
    }
  };

  const handleSelectCourse = async (course) => {
    setSelectedCourse(course);
    await fetchCourseStudents(course.id);
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);

    // Extract email username (remove domain)
    const emailUsername = student.email.split("@")[0];

    // Pre-fill form fields
    form.setValue("studentFirstName", student.firstName);
    form.setValue("studentLastName", student.lastName);
    form.setValue("studentEmail", emailUsername);

    // Close the modal
    onClassroomOpenChange(false);

    // Reset classroom state
    setSelectedCourse(null);
    setCourseStudents([]);
  };

  const openClassroomModal = () => {
    fetchClassroomCourses();
    onClassroomOpen();
  };

  async function onSubmit(data) {
    console.log("Form submitted with data:", data);
    setLoading(true);
    setError("");
    try {
      const formattedData = {
        ...data,
        studentName: `${data.studentFirstName} ${data.studentLastName}`,
        studentEmail: `${data.studentEmail}@franklinsabers.org`,
      };
      console.log("Formatted data:", formattedData);

      const response = await fetch("/api/teacher/create-tutor-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formattedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API error:", errorData);
        throw new Error(errorData.message || "Request failed");
      }

      const responseData = await response.json();
      console.log("API response:", responseData);

      await fetch("/api/admin/auto-match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      setSuccess(true);
      setSubmittedData(formattedData);
      form.reset(defaultValues);
      setSelectedStudent(null);
      onOpen();

      setTimeout(() => {
        setSuccess(false);
      }, 2000);
    } catch (err) {
      console.error("Error details:", err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  const handleReturnToDashboard = () => {
    router.push("/teacher/tutor-requests");
  };

  return (
    <>
      <div className="flex items-center justify-center m-4 pt-8">
        <div className="w-full max-w-4xl">
          <div className="flex justify-between items-center mb-10">
            <h1 className="text-2xl">Request A Tutor</h1>
            <Button
              type="button"
              variant="outline"
              onClick={openClassroomModal}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              Select from Google Classroom
            </Button>
          </div>

          {/* Show synced students quick select */}
          {syncedStudents.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Quick Select from Synced Classes
              </h3>
              <div className="flex flex-wrap gap-2">
                {syncedStudents.map((course) => (
                  <div key={course.courseId} className="w-full">
                    <p className="text-xs text-gray-500 mb-1">
                      {course.courseName}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {course.students.slice(0, 10).map((student) => (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() => handleSelectStudent(student)}
                          className="text-xs px-2 py-1 bg-white border rounded hover:bg-blue-50 hover:border-blue-300 transition-colors"
                        >
                          {student.fullName}
                        </button>
                      ))}
                      {course.students.length > 10 && (
                        <span className="text-xs text-gray-400 px-2 py-1">
                          +{course.students.length - 10} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedStudent && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                Selected student: <strong>{selectedStudent.fullName}</strong> (
                {selectedStudent.email})
              </p>
            </div>
          )}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className={cn("space-y-6", {
                "opacity-50 pointer-events-none": loading,
              })}
            >
              {/* Row 1: First Name and Last Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  name="studentFirstName"
                  label="First Name"
                  placeholder="Alice"
                  form={form}
                  isRequired
                  disabled={loading}
                />
                <FormInput
                  name="studentLastName"
                  label="Last Name"
                  placeholder="Jones"
                  form={form}
                  isRequired
                  disabled={loading}
                />
              </div>

              {/* Row 2: Email and Subject */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  name="studentEmail"
                  label="Student Email Address (Enter the student's username only)"
                  placeholder="alice.jones"
                  form={form}
                  isRequired
                  disabled={loading}
                />
                <FormDropDownInputWithIcons
                  name="subject"
                  label="Subject"
                  options={filteredSubjectOptions}
                  form={form}
                  isRequired
                  disabled={loading}
                  placeholder="Select a subject..."
                />
              </div>

              {/* Row 3: Tutoring Type and Preferred Times */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormDropDownInput
                  name="tutorType"
                  label="Tutoring Type"
                  options={tutorTypeOptions}
                  form={form}
                  disabled={loading}
                />
                <FormMultiSelectInput
                  name="preferredTimes"
                  label="Preferred Times"
                  options={preferredTimesOptionsNew}
                  form={form}
                  disabled={loading}
                />
              </div>

              {/* Row 4: Description */}
              <FormTextarea
                name="description"
                label="Additional Description"
                placeholder="Please provide any additional details about the tutoring request, specific topics to focus on, student's learning style, etc."
                form={form}
                disabled={loading}
                rows={4}
              />

              <p
                className={cn("text-danger fill-danger", error ? "" : "hidden")}
              >
                <BsExclamationCircle />
                <span>{error}</span>
              </p>
              <Button
                className={cn("w-full mb-7", {
                  "bg-green-500": success,
                  "hover:bg-green-600": success,
                })}
                type="submit"
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Please wait
                  </>
                ) : success ? (
                  "Success"
                ) : (
                  "Submit"
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        isDismissable={false}
        isKeyboardDismissDisabled={true}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Request Successfully Made ✅
              </ModalHeader>
              <ModalBody>
                {submittedData && (
                  <>
                    <p>
                      <strong>Student Name:</strong> {submittedData.studentName}
                    </p>
                    <p>
                      <strong>Student Email:</strong>{" "}
                      {submittedData.studentEmail}
                    </p>
                    <p>
                      <strong>Subject:</strong> {submittedData.subject}
                    </p>
                    <p>
                      <strong>Preferred Times:</strong>{" "}
                      {submittedData.preferredTimes?.join(", ") ||
                        "None specified"}
                    </p>
                  </>
                )}
              </ModalBody>
              <ModalFooter>
                <NextUIButton color="primary" onPress={handleReturnToDashboard}>
                  Return to Dashboard
                </NextUIButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Google Classroom Modal */}
      <Modal
        isOpen={isClassroomOpen}
        onOpenChange={onClassroomOpenChange}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Select Student from Google Classroom
                </div>
              </ModalHeader>
              <ModalBody>
                {/* Permission Error with Re-auth Button */}
                {(needsReauth || classroomError) && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-amber-800">
                          {needsReauth
                            ? "Google Classroom Access Required"
                            : "Error Loading Classroom Data"}
                        </p>
                        <p className="text-xs text-amber-700 mt-1">
                          {classroomError ||
                            classroomPermissions?.message ||
                            "You need to grant Google Classroom permissions to import students."}
                        </p>
                        <NextUIButton
                          size="sm"
                          color="warning"
                          className="mt-3"
                          onClick={handleReauthenticate}
                        >
                          Sign Out & Re-authenticate
                        </NextUIButton>
                      </div>
                    </div>
                  </div>
                )}

                {!selectedCourse ? (
                  // Course Selection View
                  <div>
                    <h3 className="text-sm font-medium mb-3">
                      Select a Course
                    </h3>
                    {loadingCourses ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                        <span className="ml-2 text-gray-500">
                          Loading courses...
                        </span>
                      </div>
                    ) : classroomCourses.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <p>No active courses found.</p>
                        <p className="text-sm mt-1">
                          Make sure you are a teacher in at least one Google
                          Classroom course.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {classroomCourses.map((course) => (
                          <div
                            key={course.id}
                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectCourse(course)}
                              className="flex-1 text-left"
                            >
                              <p className="font-medium">{course.name}</p>
                              {course.section && (
                                <p className="text-sm text-gray-500">
                                  {course.section}
                                </p>
                              )}
                            </button>
                            <div className="flex gap-2">
                              <NextUIButton
                                size="sm"
                                variant="flat"
                                isLoading={syncingStudents}
                                onClick={() => handleSyncCourse(course)}
                                startContent={
                                  !syncingStudents && (
                                    <RefreshCw className="h-3 w-3" />
                                  )
                                }
                              >
                                Sync
                              </NextUIButton>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  // Student Selection View
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourse(null);
                          setCourseStudents([]);
                        }}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        ← Back to courses
                      </button>
                      <span className="text-gray-400">|</span>
                      <span className="font-medium">{selectedCourse.name}</span>
                    </div>

                    {loadingStudents ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                        <span className="ml-2 text-gray-500">
                          Loading students...
                        </span>
                      </div>
                    ) : courseStudents.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <p>No students found in this course.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {courseStudents.map((student) => (
                          <button
                            key={student.googleId}
                            type="button"
                            onClick={() => handleSelectStudent(student)}
                            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors text-left"
                          >
                            {student.photoUrl ? (
                              <img
                                src={student.photoUrl}
                                alt=""
                                className="w-8 h-8 rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
                                {student.firstName?.[0] || "?"}
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-sm">
                                {student.fullName}
                              </p>
                              <p className="text-xs text-gray-500">
                                {student.email}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <NextUIButton variant="light" onPress={onClose}>
                  Cancel
                </NextUIButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};

export default CreateRequest;
