"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Check, X } from "lucide-react";

interface CalendarClientProps {
  initialMonth: string; // YYYY-MM
  initialSummary: Record<string, { doses: number; vitals: number; logs: number; checkIn: boolean }>;
}

export function CalendarClient({ initialMonth, initialSummary }: CalendarClientProps) {
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [summary, setSummary] = useState(initialSummary);
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toISOString().slice(0, 10));
  const [dayDetails, setDayDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingMonth, setLoadingMonth] = useState(false);

  const [year, month] = currentMonth.split("-").map(Number);
  const monthDate = new Date(year, month - 1, 1);
  const monthName = monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 0 = Sun

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayIndex }, (_, i) => i);

  const handlePrevMonth = async () => {
    const prevDate = new Date(year, month - 2, 1);
    const newMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
    setCurrentMonth(newMonthStr);
    fetchMonthSummary(newMonthStr);
  };

  const handleNextMonth = async () => {
    const nextDate = new Date(year, month, 1);
    const newMonthStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}`;
    setCurrentMonth(newMonthStr);
    fetchMonthSummary(newMonthStr);
  };

  const fetchMonthSummary = async (m: string) => {
    try {
      setLoadingMonth(true);
      const res = await fetch(`/api/calendar?month=${m}`);
      const data = await res.json();
      if (data.ok) {
        setSummary(data.summary);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingMonth(false);
    }
  };

  const fetchDayDetails = async (dateStr: string) => {
    try {
      setLoadingDetails(true);
      setSelectedDate(dateStr);
      const res = await fetch(`/api/calendar?date=${dateStr}`);
      const data = await res.json();
      if (data.ok) {
        setDayDetails(data.events);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchDayDetails(selectedDate);
    }
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🗓️</span>
            <h1 className="text-2xl font-black tracking-tight text-ink">Health Calendar</h1>
          </div>
          <p className="text-sm text-ink-muted mt-1">
            Visual month overview of medication schedules, vital logs, and completed health check-ins.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/app/timeline"
            className="lif-btn-secondary text-xs flex items-center gap-1.5 py-2 px-3.5"
          >
            <Clock className="w-4 h-4" />
            <span>Timeline View</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-ink">{monthName}</h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrevMonth}
                disabled={loadingMonth}
                className="p-2 rounded-xl bg-surface-subtle hover:bg-line/40 text-ink transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                disabled={loadingMonth}
                className="p-2 rounded-xl bg-surface-subtle hover:bg-line/40 text-ink transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 text-center text-xs font-bold text-ink-muted pb-2 border-b border-line">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {blanks.map((b) => (
              <div key={`blank-${b}`} className="min-h-14 sm:min-h-18 p-1 rounded-xl bg-surface-subtle/30 opacity-30" />
            ))}

            {daysArray.map((day) => {
              const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayData = summary[dateKey];
              const isSelected = selectedDate === dateKey;
              const isToday = todayStr === dateKey;

              const hasData = dayData && (dayData.doses > 0 || dayData.vitals > 0 || dayData.logs > 0 || dayData.checkIn);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => fetchDayDetails(dateKey)}
                  className={`min-h-14 sm:min-h-18 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? "border-primary bg-primary-soft shadow-xs ring-2 ring-primary/30"
                      : isToday
                      ? "border-primary/50 bg-surface shadow-xs"
                      : "border-line bg-surface hover:border-line-dark hover:bg-surface-subtle/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        isToday
                          ? "flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px]"
                          : isSelected
                          ? "text-primary font-black"
                          : "text-ink"
                      }`}
                    >
                      {day}
                    </span>
                    {dayData?.checkIn && (
                      <span className="text-[10px]" title="Check-in completed">
                        ✅
                      </span>
                    )}
                  </div>

                  {hasData && (
                    <div className="flex items-center gap-1 flex-wrap mt-1">
                      {dayData.doses > 0 && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-primary"
                          title={`${dayData.doses} meds scheduled/taken`}
                        />
                      )}
                      {dayData.vitals > 0 && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                          title={`${dayData.vitals} vitals recorded`}
                        />
                      )}
                      {dayData.logs > 0 && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-success"
                          title={`${dayData.logs} health logs recorded`}
                        />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-ink-muted pt-3 border-t border-line">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" /> Medications
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" /> Vitals
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" /> Health Logs
            </span>
            <span className="flex items-center gap-1.5">
              <span>✅</span> Daily Check-In
            </span>
          </div>
        </div>

        {/* Selected Day Details Panel */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Selected Day</span>
              <h3 className="text-base font-black text-ink">
                {selectedDate
                  ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Pick a date"}
              </h3>
            </div>
            {selectedDate === todayStr && (
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-extrabold text-primary-dark">
                Today
              </span>
            )}
          </div>

          {loadingDetails ? (
            <div className="py-12 text-center text-xs text-ink-muted">Loading day details...</div>
          ) : !dayDetails ? (
            <div className="py-12 text-center text-xs text-ink-muted">Select a date on the calendar</div>
          ) : (
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
              {/* Daily Check-In status */}
              <div className="p-3 rounded-xl bg-surface-subtle border border-line flex items-center justify-between text-xs">
                <span className="font-bold text-ink">Daily Check-In</span>
                {dayDetails.checkIn ? (
                  <span className="text-success font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Completed
                  </span>
                ) : (
                  <span className="text-ink-muted flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Not Logged
                  </span>
                )}
              </div>

              {/* Medications for day */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Medication Doses ({dayDetails.doses?.length || 0})
                </h4>
                {dayDetails.doses?.length === 0 ? (
                  <p className="text-xs text-ink-muted">No scheduled doses for this day.</p>
                ) : (
                  <div className="space-y-1.5">
                    {dayDetails.doses.map((d: any) => (
                      <div key={d.id} className="p-2.5 rounded-xl border border-line bg-surface text-xs flex items-center justify-between">
                        <div>
                          <div className="font-bold text-ink">{d.medication?.name}</div>
                          <div className="text-[11px] text-ink-muted">
                            {new Date(d.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          d.status === "taken" ? "bg-success/15 text-success" :
                          d.status === "skipped" ? "bg-warning/15 text-warning" :
                          d.status === "missed" ? "bg-crisis/15 text-crisis" :
                          "bg-primary-soft text-primary-dark"
                        }`}>
                          {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Vitals for day */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Vitals ({dayDetails.vitals?.length || 0})
                </h4>
                {dayDetails.vitals?.length === 0 ? (
                  <p className="text-xs text-ink-muted">No vitals logged.</p>
                ) : (
                  <div className="space-y-1.5">
                    {dayDetails.vitals.map((v: any) => (
                      <div key={v.id} className="p-2.5 rounded-xl border border-line bg-surface text-xs flex items-center justify-between">
                        <div>
                          <span className="font-bold text-ink">{v.type}</span>
                          {v.context && <span className="text-ink-muted text-[11px]"> • {v.context}</span>}
                        </div>
                        <span className="font-mono font-bold text-accent">
                          {v.type === "BP" ? `${v.systolic}/${v.diastolic} mmHg` : `${v.value} ${v.unit}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Health logs */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Daily Logs ({dayDetails.logs?.length || 0})
                </h4>
                {dayDetails.logs?.length === 0 ? (
                  <p className="text-xs text-ink-muted">No activity or metric logs.</p>
                ) : (
                  <div className="space-y-1.5">
                    {dayDetails.logs.map((l: any) => (
                      <div key={l.id} className="p-2 rounded-xl bg-surface-subtle text-xs flex items-center justify-between">
                        <span className="capitalize text-ink">{l.type.replace(/_/g, " ")}</span>
                        <span className="font-bold text-ink">{l.value} {l.unit}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
