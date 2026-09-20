"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";

export function MedicalDisclaimer({ compact = false }: { compact?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  if (compact) {
    return (
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 text-xs text-amber-300/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Research Intelligence Tool:</strong> Not for direct clinical diagnosis or personal medical advice.
          </span>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-amber-400 hover:text-amber-200 underline font-medium text-[11px] shrink-0"
        >
          {expanded ? "Less" : "Details"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-slate-900/60 border border-amber-500/30 rounded-xl p-4 shadow-lg backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-amber-500/20 rounded-lg border border-amber-500/30 shrink-0 text-amber-400">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-amber-200 tracking-wide uppercase flex items-center gap-2">
              <span>Medical Knowledge & Clinical Research Disclaimer</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30">
                Non-Diagnostic
              </span>
            </h4>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-amber-400/80 hover:text-amber-300 flex items-center gap-1 font-medium transition"
            >
              {expanded ? (
                <>
                  <span>Hide Details</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Full Notice</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            This tool organizes and visualizes dataset-derived medical information from the <em>Comprehensive Disease &amp; Symptoms Master</em> repository.
            It is an investigative computational taxonomy and <strong>not a medical diagnosis, triage guarantee, or treatment recommendation</strong>.
          </p>
          {expanded && (
            <div className="pt-2 mt-2 border-t border-amber-500/20 text-xs text-slate-400 space-y-1.5 animate-fadeIn">
              <p>
                • <strong>Dataset Association vs. Clinical Diagnosis:</strong> Statistical co-occurrence of symptoms and diseases reflects benchmark cohorts and empirical mapping models, not deterministic clinical causation.
              </p>
              <p>
                • <strong>Emergency Situations:</strong> If you or someone you are assisting is experiencing acute distress, chest pain, difficulty breathing, sudden neurological deficits, or a medical emergency, call your local emergency services (e.g. 911 / 112 / 108) immediately.
              </p>
              <p>
                • <strong>Professional Care:</strong> Always consult qualified licensed physicians or clinical specialists for individual diagnostic workups and therapeutic protocols.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
