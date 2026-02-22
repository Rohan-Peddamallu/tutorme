"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  BookOpen,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  RefreshCw,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Search,
  Star,
  Bell,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Chip, Input, Button as NextUIButton } from "@nextui-org/react";
import { cn } from "@/lib/utils";

const DAY_LABELS = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
};

const DAY_FULL = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};

const STATUS_CONFIG = {
  CONFIRMED: { color: "success", label: "Confirmed" },
  MATCHED: { color: "primary", label: "Pending Confirmation" },
  PENDING: { color: "warning", label: "Pending Match" },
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

// Profile card at the top
const TutorProfileCard = ({ tutor }) => (
  <div className="bg-white rounded-2xl border shadow-sm p-6 mb-6">
    <div className="flex items-start gap-5 flex-wrap">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-2xl font-bold flex-shrink-0">
        {(tutor.name?.[0] || "T").toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <h2 className="text-xl font-bold text-gray-900">{tutor.name}</h2>
        <p className="text-sm text-gray-500">{tutor.email}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {tutor.subjects.map((s) => (
            <Chip key={s} size="sm" color="secondary" variant="flat">
              {s}
            </Chip>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 min-w-[140px]">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Gold Block Days
        </p>
        <div className="flex flex-wrap gap-1">
          {tutor.goldBlockDays.length > 0 ? (
            tutor.goldBlockDays.map((day) => (
              <Chip key={day} size="sm" color="warning" variant="flat">
                {DAY_FULL[day] || day}
              </Chip>
            ))
          ) : (
            <p className="text-xs text-gray-400">None set</p>
          )}
        </div>
      </div>
    </div>
  </div>
);

// Weekly mini-calendar for a single student
const WeeklyCalendar = ({ weekDates, sessions }) => {
  const sessionsByDate = {};
  for (const s of sessions) {
    const key = new Date(s.scheduledDate).toDateString();
    sessionsByDate[key] = s;
  }

  return (
    <div className="grid grid-cols-5 gap-1.5 mt-3">
      {weekDates.map((date) => {
        const key = date.toDateString();
        const session = sessionsByDate[key];
        const isToday = key === new Date().toDateString();
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        const dayNum = date.getDate();

        return (
          <div
            key={key}
            className={cn(
              "rounded-lg border p-2 text-center text-xs transition",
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
              {dayNum}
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

// Individual student pairing card
const StudentCard = ({ pairing, weekDates }) => {
  const [expanded, setExpanded] = useState(false);
  const config = STATUS_CONFIG[pairing.status] || {
    color: "default",
    label: pairing.status,
  };

  return (
    <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 transition"
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Avatar */}
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 font-semibold text-sm flex-shrink-0">
          {(pairing.studentName?.[0] || "?").toUpperCase()}
        </div>

        {/* Student info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900 truncate">
              {pairing.studentName}
            </p>
            <Chip size="sm" color={config.color} variant="flat">
              {config.label}
            </Chip>
          </div>
          <p className="text-xs text-gray-500 truncate">{pairing.studentEmail}</p>
        </div>

        {/* Subject + expand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-gray-700">{pairing.subject}</p>
            {pairing.tutorType && (
              <p className="text-xs text-gray-400">{pairing.tutorType}</p>
            )}
          </div>
          <div className="text-gray-400">
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="border-t bg-gray-50 px-5 py-4 space-y-4">
          {/* Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Subject
              </p>
              <p className="mt-0.5 font-medium text-gray-800">
                {pairing.subject}
              </p>
            </div>
            {pairing.tutorType && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Tutoring Type
                </p>
                <p className="mt-0.5 font-medium text-gray-800 capitalize">
                  {pairing.tutorType}
                </p>
              </div>
            )}
            {pairing.teacherName && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Teacher
                </p>
                <p className="mt-0.5 font-medium text-gray-800">
                  {pairing.teacherName}
                </p>
              </div>
            )}
            {pairing.description && (
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Notes
                </p>
                <p className="mt-0.5 text-gray-700 text-sm">
                  {pairing.description}
                </p>
              </div>
            )}
          </div>

          {/* Weekly calendar */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1 mb-1">
              <Calendar className="h-3.5 w-3.5" />
              This Week&apos;s Sessions
            </p>
            {weekDates.length > 0 ? (
              <WeeklyCalendar
                weekDates={weekDates}
                sessions={pairing.sessionsThisWeek}
              />
            ) : (
              <p className="text-xs text-gray-400">No session data.</p>
            )}
            {pairing.sessionsThisWeek.length === 0 && (
              <p className="text-xs text-gray-400 mt-2">
                No session scheduled for this student this week.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Pending request card — tutor needs to accept or decline
const PendingRequestCard = ({ pairing, onRespond, responding }) => (
  <div className="bg-white rounded-xl border-2 border-amber-200 shadow-sm overflow-hidden">
    <div className="flex items-center gap-4 px-5 py-4 bg-amber-50">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-semibold text-sm flex-shrink-0">
        {(pairing.studentName?.[0] || "?").toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-gray-900">{pairing.studentName}</p>
          <Chip size="sm" color="warning" variant="flat">
            Awaiting Your Response
          </Chip>
        </div>
        <p className="text-xs text-gray-500 truncate">{pairing.studentEmail}</p>
      </div>
    </div>
    <div className="px-5 py-4">
      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Subject</p>
          <p className="font-medium text-gray-800 mt-0.5">{pairing.subject}</p>
        </div>
        {pairing.tutorType && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Type</p>
            <p className="font-medium text-gray-800 mt-0.5 capitalize">{pairing.tutorType}</p>
          </div>
        )}
        {pairing.teacherName && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Teacher</p>
            <p className="font-medium text-gray-800 mt-0.5">{pairing.teacherName}</p>
          </div>
        )}
        {pairing.description && (
          <div className="col-span-2">
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Notes</p>
            <p className="text-gray-700 mt-0.5 text-sm">{pairing.description}</p>
          </div>
        )}
      </div>
      <div className="flex gap-3">
        <NextUIButton
          color="success"
          variant="flat"
          size="sm"
          className="flex-1"
          isLoading={responding === `${pairing.id}-accept`}
          isDisabled={!!responding}
          startContent={!responding && <ThumbsUp className="h-4 w-4" />}
          onPress={() => onRespond(pairing.id, "accept")}
        >
          Accept
        </NextUIButton>
        <NextUIButton
          color="danger"
          variant="flat"
          size="sm"
          className="flex-1"
          isLoading={responding === `${pairing.id}-decline`}
          isDisabled={!!responding}
          startContent={!responding && <ThumbsDown className="h-4 w-4" />}
          onPress={() => onRespond(pairing.id, "decline")}
        >
          Decline
        </NextUIButton>
      </div>
    </div>
  </div>
);

// Main page
const TutorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [responding, setResponding] = useState(null); // `${requestId}-accept` or `${requestId}-decline`
  const [responseMsg, setResponseMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tutor/me");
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
        const res = await fetch("/api/tutor/respond", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId, action }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to respond");
        setResponseMsg(
          action === "accept"
            ? "Great! You've accepted this student."
            : "Request declined. They'll be matched with another tutor."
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

  const { tutor, pairings, weekRange } = data;
  const weekDates = getWeekDates(weekRange?.start);

  // Split into pending (needs tutor response) and active
  const pendingPairings = pairings.filter((p) => p.awaitingTutorResponse);
  const activePairings = pairings.filter((p) => !p.awaitingTutorResponse);

  const filtered = activePairings.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.studentName?.toLowerCase().includes(q) ||
      p.studentEmail?.toLowerCase().includes(q) ||
      p.subject?.toLowerCase().includes(q)
    );
  });

  const confirmedCount = activePairings.filter((p) =>
    ["CONFIRMED", "APPROVED"].includes(p.status)
  ).length;
  const totalSessionsThisWeek = activePairings.reduce(
    (sum, p) => sum + p.sessionsThisWeek.length,
    0
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-3">
            <Star className="h-7 w-7 text-primary" />
            My Dashboard
          </h1>
          <p className="text-gray-500 text-sm">
            Your assigned students and weekly schedule.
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

      {/* Profile */}
      <TutorProfileCard tutor={tutor} />

      {/* Response message */}
      {responseMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          {responseMsg}
        </div>
      )}

      {/* Pending requests needing tutor's response */}
      {pendingPairings.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
            <Bell className="h-4 w-4 text-amber-500" />
            Pending Your Response ({pendingPairings.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pendingPairings.map((p) => (
              <PendingRequestCard
                key={p.id}
                pairing={p}
                onRespond={handleRespond}
                responding={responding}
              />
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-xl border p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{pairings.length}</p>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
            <Users className="h-3.5 w-3.5" />
            Assigned Students
          </p>
        </div>
        <div className="bg-white rounded-xl border p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{confirmedCount}</p>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirmed
          </p>
        </div>
        <div className="bg-white rounded-xl border p-4 text-center col-span-2 sm:col-span-1">
          <p className="text-2xl font-bold text-amber-500">
            {totalSessionsThisWeek}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Sessions This Week
          </p>
        </div>
      </div>

      {/* Search */}
      {activePairings.length > 0 && (
        <div className="mb-4">
          <Input
            placeholder="Search by student or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            startContent={<Search className="h-4 w-4 text-gray-400" />}
            isClearable
            onClear={() => setSearchQuery("")}
            className="max-w-sm"
          />
        </div>
      )}

      {/* Student pairings */}
      {activePairings.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed">
          <GraduationCap className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Students Assigned Yet
          </h3>
          <p className="text-gray-500 text-sm">
            You&apos;ll see your students here once a teacher creates a tutoring
            request for you.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-sm text-gray-500">
          No students match your search.
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Active Students ({filtered.length})
          </p>
          {filtered.map((pairing) => (
            <StudentCard
              key={pairing.id}
              pairing={pairing}
              weekDates={weekDates}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TutorDashboard;
