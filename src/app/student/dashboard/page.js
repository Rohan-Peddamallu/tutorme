"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  GraduationCap,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronUp,
  Bell,
  User,
} from "lucide-react";
import { Chip, Button as NextUIButton } from "@nextui-org/react";
import { cn } from "@/lib/utils";

const DAY_FULL = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};

const STATUS_CONFIG = {
  CONFIRMED: {
    color: "success",
    label: "Active",
    description: "Your tutoring arrangement is confirmed and active.",
  },
  APPROVED: {
    color: "success",
    label: "Active",
    description: "Your tutoring arrangement is confirmed and active.",
  },
  MATCHED: {
    color: "warning",
    label: "Awaiting Your Response",
    description: "A tutor has been matched for you — please accept or decline.",
  },
  TUTOR_CONFIRMED: {
    color: "primary",
    label: "Tutor Accepted — Your Turn",
    description: "Your tutor has accepted. Please confirm to finalize.",
  },
  STUDENT_CONFIRMED: {
    color: "primary",
    label: "Waiting for Tutor",
    description: "You've accepted. Waiting for your tutor to confirm.",
  },
  PENDING: {
    color: "default",
    label: "Finding a Tutor",
    description: "Your request is in the queue — we're finding the best match.",
  },
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const getWeekDates = (startIso) => {
  if (!startIso) return [];
  const monday = new Date(startIso);
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
};

// Tutor info card inside expanded request
const TutorInfo = ({ tutor }) => (
  <div className="rounded-lg bg-white border p-3">
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/10 text-secondary font-semibold text-sm flex-shrink-0">
        {(tutor.name?.[0] || "T").toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm">{tutor.name}</p>
        <p className="text-xs text-gray-500 truncate">{tutor.email}</p>
      </div>
      <div className="flex flex-wrap gap-1 justify-end">
        {(tutor.goldBlockDays || []).map((day) => (
          <Chip key={day} size="sm" variant="flat" color="warning">
            {DAY_FULL[day] || day}
          </Chip>
        ))}
      </div>
    </div>
    {tutor.subjects?.length > 0 && (
      <div className="flex flex-wrap gap-1 mt-2">
        {tutor.subjects.map((s) => (
          <Chip key={s} size="sm" variant="flat" color="secondary">
            {s}
          </Chip>
        ))}
      </div>
    )}
  </div>
);

// Weekly session calendar
const WeeklyCalendar = ({ weekDates, sessions }) => {
  const sessionsByDate = {};
  for (const s of sessions) {
    const key = new Date(s.scheduledDate).toDateString();
    sessionsByDate[key] = s;
  }

  return (
    <div className="grid grid-cols-5 gap-1.5 mt-2">
      {weekDates.map((date) => {
        const key = date.toDateString();
        const session = sessionsByDate[key];
        const isToday = key === new Date().toDateString();
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

        return (
          <div
            key={key}
            className={cn(
              "rounded-lg border p-2 text-center text-xs",
              session
                ? "border-green-300 bg-green-50"
                : isToday
                ? "border-primary/30 bg-primary-50"
                : "border-gray-100 bg-gray-50"
            )}
          >
            <p
              className={cn(
                "font-medium",
                isToday ? "text-primary" : "text-gray-400"
              )}
            >
              {dayName}
            </p>
            <p
              className={cn(
                "font-bold mt-0.5",
                isToday ? "text-primary" : "text-gray-700"
              )}
            >
              {date.getDate()}
            </p>
            {session ? (
              <div className="mt-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mx-auto" />
                <p className="text-green-600 text-[10px] leading-tight mt-0.5 truncate">
                  {session.location || "Gold Block"}
                </p>
              </div>
            ) : (
              <Clock className="h-3.5 w-3.5 text-gray-200 mx-auto mt-1" />
            )}
          </div>
        );
      })}
    </div>
  );
};

// Individual request card
const RequestCard = ({ request, weekDates, onRespond, responding }) => {
  const [expanded, setExpanded] = useState(false);
  const config = STATUS_CONFIG[request.status] || {
    color: "default",
    label: request.status,
    description: "",
  };

  const needsResponse = ["MATCHED", "TUTOR_CONFIRMED"].includes(request.status);
  const isActive = ["CONFIRMED", "APPROVED"].includes(request.status);

  return (
    <div
      className={cn(
        "bg-white rounded-xl border shadow-sm overflow-hidden",
        needsResponse && "border-amber-300 ring-1 ring-amber-200"
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 transition",
          needsResponse && "bg-amber-50 hover:bg-amber-100"
        )}
        onClick={() => setExpanded((v) => !v)}
      >
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold flex-shrink-0",
            isActive
              ? "bg-green-100 text-green-700"
              : needsResponse
              ? "bg-amber-100 text-amber-700"
              : "bg-gray-100 text-gray-500"
          )}
        >
          <BookOpen className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900">{request.subject}</p>
            <Chip size="sm" color={config.color} variant="flat">
              {config.label}
            </Chip>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{config.description}</p>
        </div>
        <div className="text-gray-400 flex-shrink-0">
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="border-t bg-gray-50 px-5 py-4 space-y-4">
          {/* Tutor info */}
          {request.tutor && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                {needsResponse ? "Your Proposed Tutor" : "Your Tutor"}
              </p>
              <TutorInfo tutor={request.tutor} />
            </div>
          )}

          {/* Accept / Decline (for MATCHED or TUTOR_CONFIRMED) */}
          {needsResponse && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {request.status === "TUTOR_CONFIRMED"
                  ? "Your tutor has accepted — confirm to finalize!"
                  : "Do you accept this tutor?"}
              </p>
              <div className="flex gap-3">
                <NextUIButton
                  color="success"
                  variant="flat"
                  size="sm"
                  className="flex-1"
                  isLoading={responding === `${request.id}-accept`}
                  isDisabled={!!responding}
                  startContent={
                    !responding && <ThumbsUp className="h-4 w-4" />
                  }
                  onPress={() => onRespond(request.id, "accept")}
                >
                  Accept Tutor
                </NextUIButton>
                <NextUIButton
                  color="danger"
                  variant="flat"
                  size="sm"
                  className="flex-1"
                  isLoading={responding === `${request.id}-decline`}
                  isDisabled={!!responding}
                  startContent={
                    !responding && <ThumbsDown className="h-4 w-4" />
                  }
                  onPress={() => onRespond(request.id, "decline")}
                >
                  Decline
                </NextUIButton>
              </div>
            </div>
          )}

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            {request.tutorType && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">
                  Type
                </p>
                <p className="font-medium text-gray-800 mt-0.5 capitalize">
                  {request.tutorType}
                </p>
              </div>
            )}
            {request.teacherName && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">
                  Requested By
                </p>
                <p className="font-medium text-gray-800 mt-0.5">
                  {request.teacherName}
                </p>
              </div>
            )}
            {request.description && (
              <div className="col-span-2">
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">
                  Notes
                </p>
                <p className="text-gray-700 mt-0.5 text-sm">
                  {request.description}
                </p>
              </div>
            )}
          </div>

          {/* Weekly calendar (only for active pairings) */}
          {isActive && weekDates.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1 mb-1">
                <Calendar className="h-3.5 w-3.5" />
                This Week&apos;s Sessions
              </p>
              <WeeklyCalendar
                weekDates={weekDates}
                sessions={request.sessionsThisWeek}
              />
              {request.sessionsThisWeek.length === 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  No session scheduled this week yet.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Main page
const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [responding, setResponding] = useState(null);
  const [responseMsg, setResponseMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/student/me");
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to load dashboard");
      }
      setData(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRespond = useCallback(
    async (requestId, action) => {
      setResponding(`${requestId}-${action}`);
      setResponseMsg("");
      try {
        const res = await fetch("/api/student/respond", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId, action }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to respond");
        setResponseMsg(
          action === "accept"
            ? "You've accepted your tutor! Waiting for them to confirm too."
            : "Request declined. Your teacher will be notified to find a new match."
        );
        await fetchData();
      } catch (err) {
        setResponseMsg(err.message);
      } finally {
        setResponding(null);
      }
    },
    [fetchData]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
          {error}
        </div>
      </div>
    );
  }

  const { student, requests, weekRange } = data;
  const weekDates = getWeekDates(weekRange?.start);

  const pendingRequests = requests.filter((r) => r.isPending);
  const activeRequests = requests.filter((r) =>
    ["CONFIRMED", "APPROVED"].includes(r.status)
  );
  const waitingRequests = requests.filter((r) =>
    ["PENDING", "STUDENT_CONFIRMED"].includes(r.status)
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Hi, {student?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-gray-500 text-sm">
            Here are your tutoring requests and pairings.
          </p>
          {weekRange && (
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Week of {formatDate(weekRange.start)} –{" "}
              {formatDate(weekRange.end)}
            </p>
          )}
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition px-3 py-2 rounded-lg border border-gray-200 hover:border-primary bg-white"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Response message */}
      {responseMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          {responseMsg}
        </div>
      )}

      {/* No requests at all */}
      {requests.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed">
          <GraduationCap className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Tutoring Requests Yet
          </h3>
          <p className="text-gray-500 text-sm">
            Your teacher will create a request when you need a tutor. Check
            back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Needs your response */}
          {pendingRequests.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Bell className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-gray-700">
                  Action Required ({pendingRequests.length})
                </h2>
              </div>
              <div className="space-y-3">
                {pendingRequests.map((r) => (
                  <RequestCard
                    key={r.id}
                    request={r}
                    weekDates={weekDates}
                    onRespond={handleRespond}
                    responding={responding}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Active confirmed pairings */}
          {activeRequests.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <h2 className="text-sm font-semibold text-gray-700">
                  Active Pairings ({activeRequests.length})
                </h2>
              </div>
              <div className="space-y-3">
                {activeRequests.map((r) => (
                  <RequestCard
                    key={r.id}
                    request={r}
                    weekDates={weekDates}
                    onRespond={handleRespond}
                    responding={responding}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Waiting (PENDING / STUDENT_CONFIRMED) */}
          {waitingRequests.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-gray-400" />
                <h2 className="text-sm font-semibold text-gray-700">
                  In Progress ({waitingRequests.length})
                </h2>
              </div>
              <div className="space-y-3">
                {waitingRequests.map((r) => (
                  <RequestCard
                    key={r.id}
                    request={r}
                    weekDates={weekDates}
                    onRespond={handleRespond}
                    responding={responding}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
