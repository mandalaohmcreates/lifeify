"use client";

import React, { useState } from "react";
import { Plus, Trash2, ShieldCheck, HeartPulse } from "lucide-react";

interface HistoryItem {
  id: string;
  condition: string;
  relationship: string;
  notes: string | null;
  createdAt: Date | string;
}

const RELATIONSHIPS = [
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Maternal Grandfather",
  "Maternal Grandmother",
  "Paternal Grandfather",
  "Paternal Grandmother",
  "Uncle",
  "Aunt",
  "Other",
];

const COMMON_CONDITIONS = [
  "Type 2 Diabetes",
  "Hypertension (High BP)",
  "Coronary Artery Disease",
  "Asthma",
  "Thyroid Disorder",
  "Chronic Kidney Disease",
  "Osteoarthritis",
  "Other",
];

export function FamilyHistoryClient({ initialHistory }: { initialHistory: HistoryItem[] }) {
  const [items, setItems] = useState<HistoryItem[]>(initialHistory);
  const [showModal, setShowModal] = useState(false);
  const [condition, setCondition] = useState(COMMON_CONDITIONS[0]);
  const [customCondition, setCustomCondition] = useState("");
  const [relationship, setRelationship] = useState(RELATIONSHIPS[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const finalCondition = condition === "Other" ? customCondition.trim() : condition;
    if (!finalCondition) return;

    try {
      const res = await fetch("/api/family/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ condition: finalCondition, relationship, notes }),
      });
      const data = await res.json();
      if (data.ok && data.data) {
        setItems((prev) => [data.data, ...prev]);
        setShowModal(false);
        setNotes("");
        setCustomCondition("");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/family/history/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">👨‍👩‍👧</span>
            <h1 className="text-2xl font-black tracking-tight text-ink">Family Medical History</h1>
          </div>
          <p className="text-sm text-ink-muted mt-1">
            Maintain a clean record of familial health conditions for reference during clinical consultations.
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="lif-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add Family Record</span>
        </button>
      </div>

      {/* Safety Note */}
      <div className="p-4 bg-primary-soft/60 border border-primary/20 rounded-xl text-xs text-primary-dark flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <strong>Deterministic Record:</strong> Family medical history is kept purely for your personal knowledge
          and sharing with physicians. LIFEIFY does not compute AI diagnosis or automated genetic risk models.
        </div>
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center text-ink-muted space-y-3">
          <HeartPulse className="w-10 h-10 mx-auto text-ink-muted/50" />
          <h3 className="font-bold text-ink text-sm">No Family History Logged</h3>
          <p className="text-xs text-ink-soft max-w-sm mx-auto">
            Adding hereditary traits helps when presenting your health overview to new doctors or specialists.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-3 flex flex-col justify-between hover:border-primary/40 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary bg-primary-soft px-2 py-0.5 rounded-md border border-primary/20">
                      {item.relationship}
                    </span>
                    <h3 className="font-bold text-base text-ink mt-1.5">{item.condition}</h3>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-ink-muted hover:text-crisis rounded-lg hover:bg-surface-subtle transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {item.notes && (
                  <p className="text-xs text-ink-soft leading-relaxed bg-surface-subtle p-2.5 rounded-xl">
                    {item.notes}
                  </p>
                )}
              </div>
              <div className="text-[10px] text-ink-muted">
                Recorded {new Date(item.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl p-6 border border-line shadow-xl space-y-4 animate-slideUp">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">Add Family Condition</h2>
              <button onClick={() => setShowModal(false)} className="text-ink-muted hover:text-ink text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">Relationship</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="lif-input w-full"
                >
                  {RELATIONSHIPS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="lif-input w-full"
                >
                  {COMMON_CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {condition === "Other" && (
                <div>
                  <label className="block text-xs text-ink-muted mb-1">Specify Condition</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter condition name"
                    value={customCondition}
                    onChange={(e) => setCustomCondition(e.target.value)}
                    className="lif-input w-full"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-ink-muted mb-1">Notes / Onset Age (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Diagnosed at age 55, managed with oral medication"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="lif-input w-full"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="lif-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="lif-btn-primary"
                >
                  {loading ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
