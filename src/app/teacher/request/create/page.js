"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Loader2,
  Users,
  RefreshCw,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Check,
  UserPlus,
  BookOpen,
  GraduationCap,
  Search,
  Trash2,
  MoreVertical,
  ArrowUpDown,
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
  Checkbox,
  CheckboxGroup,
  Chip,
  Select,
  SelectItem,
  Input,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@nextui-org/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const splitName = (name = "") =>
  name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

const getFirstName = (student) =>
  student?.firstName || splitName(student?.fullName || "")[0] || "";

const getLastName = (student) => {
  if (student?.lastName) return student.lastName;
  const parts = splitName(student?.fullName || "");
  return parts.length > 1 ? parts[parts.length - 1] : "";
};

const compareStudentsByName = (a, b) => {
  const lastCompare = getLastName(a).localeCompare(getLastName(b));
  if (lastCompare !== 0) return lastCompare;

  const firstCompare = getFirstName(a).localeCompare(getFirstName(b));
  if (firstCompare !== 0) return firstCompare;

  return (a.fullName || "").localeCompare(b.fullName || "");
};

const formatStudentDisplayName = (fullName = "") => {
  const parts = splitName(fullName);
  if (parts.length === 0) return "Student";
  if (parts.length === 1) return parts[0];
  const first = parts[0];
  const lastInitial = parts[parts.length - 1]?.[0] || "";
  return lastInitial ? `${first} ${lastInitial}.` : first;
};

const truncateText = (text = "", maxLength = 32) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  const sliceLength = Math.max(0, maxLength - 3);
  return `${text.slice(0, sliceLength)}...`;
};

const normalizeCourses = (courses = []) =>
  courses
    .map((course) => ({
      ...course,
      students: [...(course.students || [])].sort(compareStudentsByName),
    }))
    .sort((a, b) =>
      (a.courseName || "").localeCompare(b.courseName || "", undefined, {
        sensitivity: "base",
      }),
    );

const CreateRequest = () => {
  const router = useRouter();

  // Core state
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");

  // Data state
  const [syncedStudents, setSyncedStudents] = useState([]);
  const [studentRequestMap, setStudentRequestMap] = useState({});
  const [availableTutors, setAvailableTutors] = useState([]);
  const [teacherClasses, setTeacherClasses] = useState([]);

  // Google Classroom state
  const [classroomCourses, setClassroomCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [syncingStudents, setSyncingStudents] = useState(false);
  const [classroomError, setClassroomError] = useState("");
  const [classroomPermissions, setClassroomPermissions] = useState(null);
  const [needsReauth, setNeedsReauth] = useState(false);

  // UI state
  const [selectedClass, setSelectedClass] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [sortField, setSortField] = useState("name"); // "name" | "status"
  const [sortDirection, setSortDirection] = useState("asc"); // "asc" | "desc"

  // Manual entry state
  const [manualStudent, setManualStudent] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    tutorId: "",
    tutorType: "",
    preferredTimes: [],
    description: "",
  });

  // Modals
  const {
    isOpen: isClassroomOpen,
    onOpen: onClassroomOpen,
    onOpenChange: onClassroomOpenChange,
  } = useDisclosure();
  const {
    isOpen: isSuccessOpen,
    onOpen: onSuccessOpen,
    onOpenChange: onSuccessOpenChange,
  } = useDisclosure();
  const {
    isOpen: isDeleteModalOpen,
    onOpen: onDeleteModalOpen,
    onOpenChange: onDeleteModalChange,
  } = useDisclosure();
  const [successData, setSuccessData] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Flatten subjects for dropdown
  const allSubjects = subjectsOptions.flatMap((group) =>
    group.options.map((opt) => ({ value: opt.value, label: opt.label })),
  );

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setPageLoading(true);
    await Promise.all([
      fetchSyncedStudents(),
      fetchStudentRequests(),
      fetchAvailableTutors(),
      fetchTeacherProfile(),
      checkClassroomPermissions(),
    ]);
    setPageLoading(false);
  };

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
    await signOut({ callbackUrl: "/auth/login" });
  };

  const fetchTeacherProfile = async () => {
    try {
      const response = await fetch("/api/teacher/profile");
      if (response.ok) {
        const data = await response.json();
        if (data.classes) {
          setTeacherClasses(JSON.parse(data.classes));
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
        setSyncedStudents(normalizeCourses(data.studentsByCourse || []));
      }
    } catch (err) {
      console.error("Error fetching synced students:", err);
    }
  };

  const handleDeleteModalChange = (isOpen) => {
    if (!isOpen) {
      setCourseToDelete(null);
      setDeleteLoading(false);
    }
    onDeleteModalChange(isOpen);
  };

  const openDeleteCourseModal = (course) => {
    setCourseToDelete(course);
    onDeleteModalOpen();
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeleteLoading(true);
    try {
      const response = await fetch(
        `/api/classroom/sync?courseId=${courseToDelete.courseId}`,
        {
          method: "DELETE",
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete class");
      }

      await fetchSyncedStudents();
      if (selectedClass === courseToDelete.courseId) {
        setSelectedClass("all");
      }
      handleDeleteModalChange(false);
    } catch (err) {
      console.error("Error deleting class:", err);
      setError(err.message || "Failed to delete class");
    } finally {
      setDeleteLoading(false);
    }
  };

  const fetchStudentRequests = async () => {
    try {
      const response = await fetch("/api/teacher/student-requests");
      if (response.ok) {
        const data = await response.json();
        setStudentRequestMap(data.studentRequestMap || {});
      }
    } catch (err) {
      console.error("Error fetching student requests:", err);
    }
  };

  const fetchAvailableTutors = async () => {
    try {
      const response = await fetch("/api/teacher/available-tutors");
      if (response.ok) {
        const data = await response.json();
        setAvailableTutors(data.tutors || []);
      }
    } catch (err) {
      console.error("Error fetching tutors:", err);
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

  const handleBulkSync = async () => {
    if (selectedCourses.length === 0) return;

    setSyncingStudents(true);
    setClassroomError("");
    try {
      const courses = selectedCourses.map((courseId) => {
        const course = classroomCourses.find((c) => c.id === courseId);
        return { courseId: course.id, courseName: course.name };
      });

      const response = await fetch("/api/classroom/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courses }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to sync students");
      }

      await fetchSyncedStudents();
      onClassroomOpenChange(false);
      setSelectedCourses([]);
    } catch (err) {
      console.error("Error syncing students:", err);
      setClassroomError(err.message);
    } finally {
      setSyncingStudents(false);
    }
  };

  const openClassroomModal = () => {
    fetchClassroomCourses();
    onClassroomOpen();
  };

  const handleCreateRequest = async (
    student,
    subject,
    tutorId,
    tutorType = "long-term",
  ) => {
    setLoading(true);
    setError("");
    try {
      const requestData = {
        studentName: student.fullName,
        studentEmail: student.email,
        subject,
        tutorType,
        preferredTimes: [],
        description: `Request created from Google Classroom - ${student.courseName}`,
      };

      const response = await fetch("/api/teacher/create-tutor-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Request failed");
      }

      // If a tutor was selected, we could potentially auto-match here
      // For now, we'll let the existing auto-match handle it

      await fetch("/api/admin/auto-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      // Refresh data
      await fetchStudentRequests();

      setSuccessData({
        studentName: student.fullName,
        subject,
        tutorName: tutorId
          ? availableTutors.find((t) => t.id === tutorId)?.name
          : "Auto-matching...",
      });
      onSuccessOpen();
    } catch (err) {
      console.error("Error creating request:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async () => {
    if (
      !manualStudent.firstName ||
      !manualStudent.lastName ||
      !manualStudent.email ||
      !manualStudent.subject
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const requestData = {
        studentName: `${manualStudent.firstName} ${manualStudent.lastName}`,
        studentEmail: `${manualStudent.email}@franklinsabers.org`,
        subject: manualStudent.subject,
        tutorType: manualStudent.tutorType || "long-term",
        preferredTimes: manualStudent.preferredTimes,
        description: manualStudent.description,
      };

      const response = await fetch("/api/teacher/create-tutor-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Request failed");
      }

      await fetch("/api/admin/auto-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      await fetchStudentRequests();

      setSuccessData({
        studentName: requestData.studentName,
        subject: manualStudent.subject,
        tutorName: "Auto-matching...",
      });
      onSuccessOpen();

      // Reset manual form
      setManualStudent({
        firstName: "",
        lastName: "",
        email: "",
        subject: "",
        tutorId: "",
        tutorType: "",
        preferredTimes: [],
        description: "",
      });
    } catch (err) {
      console.error("Error creating request:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get unique classes for filter
  const uniqueClasses = syncedStudents.map((c) => ({
    id: c.courseId,
    name: c.courseName,
    count: c.students?.length || 0,
  }));

  // Filter students based on selected class and search
  const flattenedStudents = syncedStudents
    .filter(
      (course) => selectedClass === "all" || course.courseId === selectedClass,
    )
    .flatMap((course) =>
      course.students.map((student) => ({
        ...student,
        courseName: course.courseName,
        courseId: course.courseId,
      })),
    );

  const filteredStudents = flattenedStudents.filter(
    (student) =>
      searchQuery === "" ||
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Get status badge for a student
  const getStudentStatus = (studentEmail) => {
    const requests = studentRequestMap[studentEmail];
    if (!requests || requests.length === 0) return null;

    const activeRequest = requests.find((r) => r.isActive);
    if (!activeRequest) return null;

    return activeRequest;
  };

  const getStatusOrder = (email) => {
    const req = getStudentStatus(email);
    if (!req) return 0; // No Request
    if (req.status === "PENDING") return 1;
    if (req.status === "MATCHED") return 2;
    if (req.status === "CONFIRMED") return 3;
    return 1;
  };

  const sortedStudents = filteredStudents.slice().sort((a, b) => {
    const dir = sortDirection === "asc" ? 1 : -1;
    if (sortField === "status") {
      const diff = getStatusOrder(a.email) - getStatusOrder(b.email);
      if (diff !== 0) return diff * dir;
      return compareStudentsByName(a, b);
    }
    // default: sort by name
    return compareStudentsByName(a, b) * dir;
  });

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Request a Tutor
        </h1>
        <p className="text-gray-600">
          Select students from your classes and assign them tutors
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button
          onClick={openClassroomModal}
          className="flex items-center gap-2"
        >
          <Users className="h-4 w-4" />
          Import from Google Classroom
        </Button>

        <Button
          variant="outline"
          onClick={() => setShowManualEntry(!showManualEntry)}
          className="flex items-center gap-2"
        >
          <UserPlus className="h-4 w-4" />
          {showManualEntry ? "Hide Manual Entry" : "Manual Entry (Backup)"}
          {showManualEntry ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Manual Entry Section (Collapsible Backup) */}
      {showManualEntry && (
        <div className="mb-8 p-6 bg-gray-50 border rounded-xl">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Manual Student Entry
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="First Name"
              placeholder="Alice"
              value={manualStudent.firstName}
              onChange={(e) =>
                setManualStudent({
                  ...manualStudent,
                  firstName: e.target.value,
                })
              }
              isRequired
            />
            <Input
              label="Last Name"
              placeholder="Jones"
              value={manualStudent.lastName}
              onChange={(e) =>
                setManualStudent({ ...manualStudent, lastName: e.target.value })
              }
              isRequired
            />
            <Input
              label="Email (username only)"
              placeholder="alice.jones"
              value={manualStudent.email}
              onChange={(e) =>
                setManualStudent({ ...manualStudent, email: e.target.value })
              }
              endContent={
                <span className="text-gray-400 text-sm">
                  @franklinsabers.org
                </span>
              }
              isRequired
            />
            <Select
              label="Subject"
              placeholder="Select subject"
              selectedKeys={
                manualStudent.subject ? [manualStudent.subject] : []
              }
              onSelectionChange={(keys) =>
                setManualStudent({
                  ...manualStudent,
                  subject: Array.from(keys)[0],
                })
              }
              isRequired
            >
              {allSubjects.map((subject) => (
                <SelectItem key={subject.value} value={subject.value}>
                  {subject.label}
                </SelectItem>
              ))}
            </Select>
            <Select
              label="Tutor (Optional)"
              placeholder="Auto-match"
              selectedKeys={
                manualStudent.tutorId ? [manualStudent.tutorId] : []
              }
              onSelectionChange={(keys) =>
                setManualStudent({
                  ...manualStudent,
                  tutorId: Array.from(keys)[0],
                })
              }
            >
              {availableTutors.map((tutor) => (
                <SelectItem key={tutor.id} value={tutor.id}>
                  {tutor.name} ({tutor.subjects.join(", ")})
                </SelectItem>
              ))}
            </Select>
            <Select
              label="Tutoring Type"
              placeholder="Select type"
              selectedKeys={
                manualStudent.tutorType ? [manualStudent.tutorType] : []
              }
              onSelectionChange={(keys) =>
                setManualStudent({
                  ...manualStudent,
                  tutorType: Array.from(keys)[0],
                })
              }
            >
              {tutorTypeOptions[0].group.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </Select>
          </div>
          <div className="mt-4">
            <Input
              label="Additional Notes (Optional)"
              placeholder="Any specific topics or learning needs..."
              value={manualStudent.description}
              onChange={(e) =>
                setManualStudent({
                  ...manualStudent,
                  description: e.target.value,
                })
              }
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={handleManualSubmit} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Request"
              )}
            </Button>
          </div>
        </div>
      )}

      {syncedStudents.length > 0 && (
        <div className="mb-6">
          <div className="flex flex-col gap-1 mb-3">
            <p className="text-sm font-semibold text-gray-900">
              Synced Classes
            </p>
            <p className="text-xs text-gray-500">
              Click a class to filter students. Use the menu to manage classes.
              Removing a class only clears it from TutorMe and can be
              re-imported anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {syncedStudents.map((course) => {
              const isSelected = selectedClass === course.courseId;
              return (
                <div
                  key={course.courseId}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedClass(isSelected ? "all" : course.courseId)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ")
                      setSelectedClass(isSelected ? "all" : course.courseId);
                  }}
                  className={cn(
                    "group relative flex w-[200px] items-center gap-3 rounded-2xl border px-4 py-3 transition cursor-pointer select-none",
                    isSelected
                      ? "border-primary bg-primary-50 ring-1 ring-primary"
                      : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-white",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-medium text-gray-900 truncate"
                      title={course.courseName}
                    >
                      {truncateText(course.courseName || "Untitled Class", 26)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {course.students?.length || 0}{" "}
                      {(course.students?.length || 0) === 1
                        ? "student"
                        : "students"}
                    </p>
                  </div>
                  {/* Kebab menu */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                  >
                    <Dropdown placement="bottom-end">
                      <DropdownTrigger>
                        <button
                          type="button"
                          className="rounded-full p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          aria-label={`Options for ${course.courseName || "class"}`}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="Class actions">
                        <DropdownItem
                          key="delete"
                          className="text-danger"
                          color="danger"
                          startContent={<Trash2 className="h-4 w-4" />}
                          onPress={() => openDeleteCourseModal(course)}
                        >
                          Delete Class
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search */}
      {syncedStudents.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px] max-w-md">
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              startContent={<Search className="h-4 w-4 text-gray-400" />}
              isClearable
              onClear={() => setSearchQuery("")}
            />
          </div>
        </div>
      )}

      {/* Student List */}
      {syncedStudents.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed">
          <GraduationCap className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Students Imported Yet
          </h3>
          <p className="text-gray-500 mb-6">
            Import students from Google Classroom to get started
          </p>
          <Button onClick={openClassroomModal}>
            <Users className="h-4 w-4 mr-2" />
            Import from Google Classroom
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th
                    className="text-left px-6 py-4 text-sm font-semibold text-gray-600 cursor-pointer select-none hover:text-gray-900 transition-colors"
                    onClick={() => toggleSort("name")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Student
                      <ArrowUpDown
                        className={cn(
                          "h-3.5 w-3.5",
                          sortField === "name"
                            ? "text-gray-900"
                            : "text-gray-400",
                        )}
                      />
                    </span>
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                    Class
                  </th>
                  <th
                    className="text-left px-6 py-4 text-sm font-semibold text-gray-600 cursor-pointer select-none hover:text-gray-900 transition-colors"
                    onClick={() => toggleSort("status")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Status
                      <ArrowUpDown
                        className={cn(
                          "h-3.5 w-3.5",
                          sortField === "status"
                            ? "text-gray-900"
                            : "text-gray-400",
                        )}
                      />
                    </span>
                  </th>
                  <th className="text-left px-4 py-4 text-sm font-semibold text-gray-600 whitespace-nowrap">
                    Assign Tutor
                  </th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sortedStudents.map((student) => {
                  const existingRequest = getStudentStatus(student.email);
                  const isExpanded = expandedStudent === student.id;

                  return (
                    <StudentRow
                      key={student.id}
                      student={student}
                      existingRequest={existingRequest}
                      availableTutors={availableTutors}
                      allSubjects={allSubjects}
                      teacherClasses={teacherClasses}
                      onCreateRequest={handleCreateRequest}
                      loading={loading}
                      isExpanded={isExpanded}
                      onToggleExpand={() =>
                        setExpandedStudent(isExpanded ? null : student.id)
                      }
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
          {sortedStudents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No students match your search
            </div>
          )}
        </div>
      )}

      {/* Google Classroom Import Modal */}
      <Modal
        isOpen={isClassroomOpen}
        onOpenChange={onClassroomOpenChange}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Import Students from Google Classroom
                </div>
              </ModalHeader>
              <ModalBody>
                {/* Permission Error */}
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
                            "You need to grant Google Classroom permissions."}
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

                <p className="text-sm text-gray-600 mb-4">
                  Select the classes you want to import students from. You can
                  select multiple classes at once.
                </p>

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
                  <CheckboxGroup
                    value={selectedCourses}
                    onValueChange={setSelectedCourses}
                    className="gap-3"
                  >
                    {classroomCourses.map((course) => (
                      <Checkbox
                        key={course.id}
                        value={course.id}
                        classNames={{
                          base: cn(
                            "inline-flex w-full max-w-full",
                            "hover:bg-gray-100 items-center justify-start",
                            "cursor-pointer rounded-lg gap-2 p-4 border",
                            "data-[selected=true]:border-primary data-[selected=true]:bg-primary-50",
                          ),
                          label: "w-full",
                        }}
                      >
                        <div className="w-full flex justify-between items-center">
                          <div>
                            <p className="font-medium">{course.name}</p>
                            {course.section && (
                              <p className="text-sm text-gray-500">
                                {course.section}
                              </p>
                            )}
                          </div>
                        </div>
                      </Checkbox>
                    ))}
                  </CheckboxGroup>
                )}
              </ModalBody>
              <ModalFooter>
                <NextUIButton variant="light" onPress={onClose}>
                  Cancel
                </NextUIButton>
                <NextUIButton
                  color="primary"
                  isLoading={syncingStudents}
                  isDisabled={selectedCourses.length === 0}
                  onPress={handleBulkSync}
                  startContent={
                    !syncingStudents && <RefreshCw className="h-4 w-4" />
                  }
                >
                  Import{" "}
                  {selectedCourses.length > 0 && `(${selectedCourses.length})`}
                </NextUIButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Class Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onOpenChange={handleDeleteModalChange}
        placement="center"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                Remove Class
              </ModalHeader>
              <ModalBody>
                <p className="text-sm text-gray-700">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold">
                    {courseToDelete?.courseName || "this class"}
                  </span>{" "}
                  from your synced list?
                </p>
                <p className="text-xs text-gray-500">
                  This only deletes the roster stored in TutorMe. You can
                  re-import it from Google Classroom whenever you need.
                </p>
              </ModalBody>
              <ModalFooter>
                <NextUIButton
                  variant="light"
                  onPress={() => {
                    handleDeleteModalChange(false);
                    onClose();
                  }}
                  isDisabled={deleteLoading}
                >
                  Cancel
                </NextUIButton>
                <NextUIButton
                  color="danger"
                  onPress={handleDeleteCourse}
                  isLoading={deleteLoading}
                >
                  Delete Class
                </NextUIButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Success Modal */}
      <Modal isOpen={isSuccessOpen} onOpenChange={onSuccessOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="h-5 w-5" />
                  Request Created Successfully
                </div>
              </ModalHeader>
              <ModalBody>
                {successData && (
                  <div className="space-y-2">
                    <p>
                      <strong>Student:</strong> {successData.studentName}
                    </p>
                    <p>
                      <strong>Subject:</strong> {successData.subject}
                    </p>
                    <p>
                      <strong>Tutor:</strong> {successData.tutorName}
                    </p>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <NextUIButton color="primary" onPress={onClose}>
                  Continue
                </NextUIButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

// Student Row Component
const StudentRow = ({
  student,
  existingRequest,
  availableTutors,
  allSubjects,
  teacherClasses,
  onCreateRequest,
  loading,
  isExpanded,
  onToggleExpand,
}) => {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTutor, setSelectedTutor] = useState("");
  const [selectedType, setSelectedType] = useState("long-term");
  const displayName = formatStudentDisplayName(student.fullName);
  const avatarInitial =
    (student.firstName ||
      student.fullName ||
      student.email ||
      "Student")[0]?.toUpperCase() || "?";

  // Filter subjects based on teacher's classes
  const filteredSubjects =
    teacherClasses.length > 0
      ? allSubjects.filter((s) => teacherClasses.includes(s.value))
      : allSubjects;

  // Filter tutors by selected subject
  const filteredTutors = selectedSubject
    ? availableTutors.filter((t) => t.subjects.includes(selectedSubject))
    : availableTutors;

  const handleSubmit = () => {
    if (!selectedSubject) return;
    onCreateRequest(student, selectedSubject, selectedTutor, selectedType);
  };

  return (
    <>
      <tr className="transition hover:bg-gray-50">
        <td className="px-6 py-4">
          <div className="flex items-center gap-3">
            {student.photoUrl ? (
              <img
                src={student.photoUrl}
                alt={`${student.fullName || "Student"} profile`}
                className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-600">
                {avatarInitial}
              </div>
            )}
            <div>
              <p
                className="font-medium text-gray-900"
                title={student.fullName || "Student"}
              >
                {displayName}
              </p>
            </div>
          </div>
        </td>
        <td className="px-6 py-4">
          <span className="text-sm text-gray-600">{student.courseName}</span>
        </td>
        <td className="px-6 py-4">
          {existingRequest ? (
            <div>
              <Chip
                size="sm"
                color={
                  existingRequest.status === "CONFIRMED"
                    ? "success"
                    : existingRequest.status === "MATCHED"
                      ? "primary"
                      : "warning"
                }
                variant="flat"
              >
                {existingRequest.status}
              </Chip>
              <p className="text-xs text-gray-500 mt-1">
                {existingRequest.subject}
                {existingRequest.tutor && ` • ${existingRequest.tutor.name}`}
              </p>
            </div>
          ) : (
            <Chip size="sm" variant="flat" color="default">
              No Request
            </Chip>
          )}
        </td>
        <td className="px-4 py-4">
          {!existingRequest && (
            <div className="flex gap-2 items-center">
              <Select
                size="sm"
                placeholder="Subject"
                className="w-28 text-xs"
                classNames={{ value: "text-xs", trigger: "min-h-8 h-8" }}
                selectedKeys={selectedSubject ? [selectedSubject] : []}
                onSelectionChange={(keys) => {
                  const val = Array.from(keys)[0] || "";
                  setSelectedSubject(val);
                  if (!val) setSelectedTutor("");
                }}
              >
                {filteredSubjects.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-xs">
                    {s.label}
                  </SelectItem>
                ))}
              </Select>
              <Select
                size="sm"
                placeholder={selectedSubject ? "Auto" : "Pick subject"}
                className="w-32 text-xs"
                classNames={{ value: "text-xs", trigger: "min-h-8 h-8" }}
                isDisabled={!selectedSubject}
                selectedKeys={selectedTutor ? [selectedTutor] : []}
                onSelectionChange={(keys) =>
                  setSelectedTutor(Array.from(keys)[0] || "")
                }
              >
                {filteredTutors.map((t) => (
                  <SelectItem key={t.id} value={t.id} className="text-xs">
                    {t.name}
                  </SelectItem>
                ))}
              </Select>
            </div>
          )}
        </td>
        <td className="px-6 py-4 text-right">
          {!existingRequest ? (
            <NextUIButton
              size="sm"
              color="primary"
              className="whitespace-nowrap text-xs px-3"
              isDisabled={!selectedSubject || loading}
              isLoading={loading}
              onClick={handleSubmit}
            >
              Create Request
            </NextUIButton>
          ) : (
            <NextUIButton size="sm" variant="flat" onClick={() => {}}>
              View Details
            </NextUIButton>
          )}
        </td>
      </tr>
    </>
  );
};

export default CreateRequest;
