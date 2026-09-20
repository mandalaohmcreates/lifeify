"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Filter, Calendar, ArrowUpRight } from "lucide-react";

export interface TimelineEvent {
  id: string;
  type: "medication" | "vital" | "log" | "checkin" | "record" | "symptom" | "prescription";
  title: string;
  subtitle: string;
  timestamp: string;
  source: string;
  icon: string;
  color: string;
}

const TYPE_FILTERS = [
  { key: "all", label: "All Events", icon: "🌐" },
  { key: "medication", label: "Medications", icon: "💊" },
  { key: "vital", label: "Vitals", icon: "🩺" },
  { key: "checkin", label: "Check-Ins", icon: "✅" },
  { key: "record", label: "Records", icon: "📑" },
  { key: "symptom", label: "Symptoms", icon: "⚠️" },
  { key: "log", label: "Daily Logs", icon: "📊" },
];

export function TimelineClient({ initialEvents }: { initialEvents: TimelineEvent[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredEvents = initialEvents.filter((e) => {
    if (filter !== "all" && e.type !== filter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.source.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Group events by date buckets
  const now = new Date();
  const todayStr = now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();

  const grouped: { [key: string]: TimelineEvent[] } = {};

  for (const event of filteredEvents) {
    const d = new Date(event.timestamp);
    let groupKey = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    if (d.toDateString() === todayStr) {
      groupKey = "Today";
    } else if (d.toDateString() === yesterdayStr) {
      groupKey = "Yesterday";
    }

    if (!grouped[groupKey]) grouped[groupKey] = [];
    grouped[groupKey].push(event);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📅</span>
            <h1 className="text-2xl font-black tracking-tight text-ink">Health Timeline</h1>
          </div>
          <p className="text-sm text-ink-muted mt-1">
            Complete provenance and unified chronological event history across all data channels.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/app/calendar"
            className="lif-btn-secondary text-xs flex items-center gap-1.5 py-2 px-3.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Calendar View</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              placeholder="Search timeline events, medications, vitals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="lif-input w-full text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                filter === f.key
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface-subtle text-ink-soft hover:bg-line/40 hover:text-ink"
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Stream */}
      {Object.keys(grouped).length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center text-ink-muted">
          <div className="text-3xl mb-2">📜</div>
          <h3 className="font-bold text-ink text-sm">No Events Found</h3>
          <p className="text-xs mt-1">
            {searchQuery || filter !== "all"
              ? "No events match your current filter or search criteria."
              : "Start logging vitals, taking medications, or tracking daily metrics to see your timeline."}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([dateLabel, events]) => (
            <div key={dateLabel} className="space-y-3">
              <div className="sticky top-14 z-10 flex items-center gap-3 bg-background/90 backdrop-blur-sm py-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-primary bg-primary-soft px-3 py-1 rounded-full border border-primary/20">
                  {dateLabel}
                </span>
                <div className="h-px flex-1 bg-line/80" />
                <span className="text-[11px] font-semibold text-ink-muted">
                  {events.length} {events.length === 1 ? "event" : "events"}
                </span>
              </div>

              <div className="space-y-2.5 pl-2 sm:pl-4 border-l-2 border-line/80 ml-3">
                {events.map((event) => {
                  const time = new Date(event.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={event.id}
                      className="group relative rounded-2xl border border-line bg-surface p-4 shadow-sm hover:border-primary/50 transition-all ml-2"
                    >
                      {/* Timeline dot */}
                      <div className="absolute -left-[1.65rem] top-5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-primary shadow-xs" />

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl mt-0.5 p-2 rounded-xl bg-surface-subtle shrink-0">
                            {event.icon}
                          </span>
                          <div>
                            <h4 className="font-bold text-sm text-ink group-hover:text-primary transition-colors">
                              {event.title}
                            </h4>
                            <p className="text-xs text-ink-soft mt-0.5 leading-relaxed">
                              {event.subtitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted bg-surface-subtle px-2 py-0.5 rounded-md border border-line/60">
                                Source: {event.source}
                              </span>
                              <span className="text-[10px] font-semibold text-ink-muted">
                                {time}
                              </span>
                            </div>
                          </div>
                        </div>

                        {event.type === "record" && (
                          <Link
                            href="/app/records"
                            className="text-xs text-primary font-bold hover:underline shrink-0 flex items-center gap-1"
                          >
                            <span>View</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {event.type === "medication" && (
                          <Link
                            href="/app/medications"
                            className="text-xs text-primary font-bold hover:underline shrink-0 flex items-center gap-1"
                          >
                            <span>Meds</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
