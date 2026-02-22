"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  Users,
  Calendar,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Search,
  RefreshCw,
  GraduationCap,
} from "lucide-react";
import { Chip, Input } from "@nextui-org/react";
import { cn } from "@/lib/utils";

const DAY_LABELS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};

const STATUS_COLORS = {
  MATCHED: "primary",
  CONFIRMED: "success",
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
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

// Simple in-memory notification store (persists for this session)
const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return new Set();
    try {
      return new Set(
        JSON.parse(localStorage.getItem("dismissedPairingNotifs") || "[]")
      );
    } catch {
      return new Set();
    }
  });

  const addNotification = useCallback(
    (id, message, type = "info") => {
      if (dismissed.has(id)) return;
      setNotifications((prev) => {
        if (prev.find((n) => n.id === id)) return prev;
        return [...prev, { id, message, type, timestamp: Date.now() }];
      });
    },
    [dismissed]
  );

  const dismiss = useCallback(
    (id) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(id);
        if (typeof window !== "undefined") {
          localStorage.setItem(
            "dismissedPairingNotifs",
            JSON.stringify([...next])
          );
        }
        return next;
      });
    },
    []
  );

  const dismissAll = useCallback(() => {
    const ids = notifications.map((n) => n.id);
    setNotifications([]);
    setDismissed((prev) => {
      const next = new Set([...prev, ...ids]);
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "dismissedPairingNotifs",
          JSON.stringify([...next])
        );
      }
      return next;
    });
  }, [notifications]);

  return { notifications, addNotification, dismiss, dismissAll };
};

const NotificationBanner = ({ notifications, onDismiss, onDismissAll }) => {
  if (notifications.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Bell className="h-4 w-4 text-amber-500" />
          {notifications.length} notification
          {notifications.length !== 1 ? "s" : ""}
        </div>
        {notifications.length > 1 && (
          <button
            onClick={onDismissAll}
            className="text-xs text-gray-400 hover:text-gray-600 underline"
          >
            Dismiss all
          </button>
        )}
      </div>
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={cn(
            "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
            notif.type === "warning"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : notif.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-blue-200 bg-blue-50 text-blue-800"
          )}
        >
          <span className="flex-1">{notif.message}</span>
          <button
            onClick={() => onDismiss(notif.id)}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0"
            aria-label="Dismiss notification"
          >
            <BellOff className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

const PairingCard = ({ pairing, weekDates }) => {
  const [expanded, setExpanded] = useState(false);
  const { tutor, sessionsThisWeek } = pairing;

  const sessionsByDate = {};
  for (const s of sessionsThisWeek) {
    const key = new Date(s.scheduledDate).toDateString();
    sessionsByDate[key] = s;
  }

  return (
    <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm flex-shrink-0">
          {(pairing.studentName?.[0] || "?").toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900 truncate">
              {pairing.studentName}
            </p>
            <Chip
              size="sm"
              color={STATUS_COLORS[pairing.status] || "default"}
              variant="flat"
            >
              {pairing.status}
            </Chip>
            {pairing.tutorType && (
              <Chip size="sm" variant="flat" color="secondary">
                {pairing.tutorType}
              </Chip>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5 truncate">
            {pairing.studentEmail}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-gray-700">{pairing.subject}</p>
            {tutor && (
              <p className="text-xs text-gray-400">
                Tutor: {tutor.name}
              </p>
            )}
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="rounded-full p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Detail */}
      {expanded && (
        <div className="border-t bg-gray-50 px-5 py-4 space-y-4">
          {/* Tutor Info */}
          {tutor && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Assigned Tutor
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/10 text-secondary font-semibold text-sm">
                  {(tutor.name?.[0] || "T").toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">
                    {tutor.name}
                  </p>
                  <p className="text-xs text-gray-500">{tutor.email}</p>
                </div>
                <div className="ml-auto flex flex-wrap gap-1">
                  {(tutor.goldBlockDays || []).map((day) => (
                    <Chip key={day} size="sm" variant="flat" color="warning">
                      {DAY_LABELS[day] || day}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* This week's sessions */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              This Week&apos;s Sessions
            </p>
            {weekDates.length > 0 ? (
              <div className="grid grid-cols-5 gap-2">
                {weekDates.map((date) => {
                  const key = date.toDateString();
                  const session = sessionsByDate[key];
                  const dayName = date.toLocaleDateString("en-US", {
                    weekday: "short",
                  });
                  const dayNum = date.getDate();
                  const isToday =
                    date.toDateString() === new Date().toDateString();
                  return (
                    <div
                      key={key}
                      className={cn(
                        "rounded-lg border p-2 text-center text-xs",
                        isToday
                          ? "border-primary bg-primary-50"
                          : "border-gray-200 bg-white",
                        session ? "border-green-300 bg-green-50" : ""
                      )}
                    >
                      <p
                        className={cn(
                          "font-medium",
                          isToday ? "text-primary" : "text-gray-500"
                        )}
                      >
                        {dayName}
                      </p>
                      <p
                        className={cn(
                          "font-semibold mt-0.5",
                          isToday ? "text-primary" : "text-gray-800"
                        )}
                      >
                        {dayNum}
                      </p>
                      {session ? (
                        <div className="mt-1">
                          <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                          <p className="text-green-700 mt-0.5 leading-tight">
                            {session.location || "Gold Block Room"}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-1">
                          <Clock className="h-4 w-4 text-gray-300 mx-auto" />
                          <p className="text-gray-300 mt-0.5">No session</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-400">No session data available.</p>
            )}
          </div>

          {/* Subject */}
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <BookOpen className="h-4 w-4" />
            <span>
              Subject: <span className="font-medium">{pairing.subject}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const TutorPairings = () => {
  const [pairings, setPairings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [weekRange, setWeekRange] = useState(null);
  const { notifications, addNotification, dismiss, dismissAll } =
    useNotifications();

  const fetchPairings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/teacher/tutor-pairings");
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to load tutor pairings");
      }
      const data = await res.json();
      setPairings(data.pairings || []);
      setWeekRange(data.weekRange || null);

      // Generate notifications
      const pending = (data.pairings || []).filter(
        (p) => p.status === "MATCHED"
      );
      if (pending.length > 0) {
        addNotification(
          `pending-confirmations-${pending.length}`,
          `${pending.length} pairing${pending.length !== 1 ? "s are" : " is"} awaiting confirmation by the tutor/student.`,
          "warning"
        );
      }

      const noSession = (data.pairings || []).filter(
        (p) => p.sessionsThisWeek.length === 0
      );
      if (noSession.length > 0) {
        addNotification(
          `no-session-this-week-${noSession.length}`,
          `${noSession.length} pairing${noSession.length !== 1 ? "s have" : " has"} no session scheduled this week.`,
          "info"
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchPairings();
  }, [fetchPairings]);

  const weekDates = getWeekDates(weekRange?.start);

  const filteredPairings = pairings.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.studentName?.toLowerCase().includes(q) ||
      p.studentEmail?.toLowerCase().includes(q) ||
      p.tutor?.name?.toLowerCase().includes(q) ||
      p.subject?.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-3">
            <Users className="h-7 w-7 text-primary" />
            Tutor Pairings
          </h1>
          <p className="text-gray-600 text-sm">
            All active tutor pairings for your students, with this week&apos;s
            scheduled sessions.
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
          onClick={fetchPairings}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition px-3 py-2 rounded-lg border border-gray-200 hover:border-primary bg-white"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      <NotificationBanner
        notifications={notifications}
        onDismiss={dismiss}
        onDismissAll={dismissAll}
      />

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Stats */}
      {pairings.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">
              {pairings.length}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Total Pairings</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {pairings.filter((p) => p.status === "CONFIRMED").length}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Confirmed</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-primary">
              {pairings.filter((p) => p.status === "MATCHED").length}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Awaiting Confirmation</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-amber-500">
              {pairings.reduce((sum, p) => sum + p.sessionsThisWeek.length, 0)}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Sessions This Week</p>
          </div>
        </div>
      )}

      {/* Search */}
      {pairings.length > 0 && (
        <div className="mb-4">
          <Input
            placeholder="Search by student, tutor, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            startContent={<Search className="h-4 w-4 text-gray-400" />}
            isClearable
            onClear={() => setSearchQuery("")}
            className="max-w-sm"
          />
        </div>
      )}

      {/* Pairings List */}
      {pairings.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed">
          <GraduationCap className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Tutor Pairings Yet
          </h3>
          <p className="text-gray-500 text-sm">
            Pairings will appear here once tutor requests are matched or
            confirmed.
          </p>
        </div>
      ) : filteredPairings.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          No pairings match your search.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPairings.map((pairing) => (
            <PairingCard key={pairing.id} pairing={pairing} weekDates={weekDates} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TutorPairings;
