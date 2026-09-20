"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Network,
  ChevronRight,
  ChevronDown,
  Search,
  Filter,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Activity,
  HeartPulse,
  Stethoscope,
  ShieldAlert,
  Compass,
  Sparkles,
  Info,
  GitFork,
  ArrowRight,
  MapPin,
  GitCompare,
  Route,
  Eye,
  EyeOff,
  FlaskConical,
  CheckCircle2,
  X,
} from "lucide-react";
import type {
  MedicalCategory,
  MedicalSubcategory,
  DiseaseCompact,
  SymptomRecord,
  TriageRule,
  OrganSystemRecord,
  TreeMode,
  ShortestPathResult,
} from "@/lib/medical/types";
import { DiseaseDetailDrawer } from "./disease-detail-drawer";
import { SymptomDetailDrawer } from "./symptom-detail-drawer";
import { TriageDetailDrawer } from "./triage-detail-drawer";
import Link from "next/link";

interface TreeVisualizerProps {
  categories: MedicalCategory[];
  subcategories: MedicalSubcategory[];
  diseasesCompact: DiseaseCompact[];
  symptoms: SymptomRecord[];
  triageRules: TriageRule[];
  organSystems: OrganSystemRecord[];
  initialMode?: TreeMode;
  initialSearch?: string;
  initialSelectedId?: string;
}

export function TreeVisualizer({
  categories,
  subcategories,
  diseasesCompact,
  symptoms,
  triageRules,
  organSystems,
  initialMode = "taxonomy",
  initialSearch = "",
  initialSelectedId = "",
}: TreeVisualizerProps) {
  // Tree Mode
  const [mode, setMode] = useState<TreeMode>(initialMode);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [selectedTriage, setSelectedTriage] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [selectedOrganSystem, setSelectedOrganSystem] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [isResearchMode, setIsResearchMode] = useState(false);

  // Path Finder Modal State
  const [showPathFinder, setShowPathFinder] = useState(false);
  const [pathStart, setPathStart] = useState("");
  const [pathEnd, setPathEnd] = useState("");
  const [pathResult, setPathResult] = useState<ShortestPathResult | null>(null);
  const [isPathLoading, setIsPathLoading] = useState(false);

  // Relationship Explorer Depth
  const [relationshipDepth, setRelationshipDepth] = useState<1 | 2 | 3>(1);

  // Expanded nodes map: nodeId -> boolean
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  // Active detail drawers & highlights
  const [selectedDiseaseCode, setSelectedDiseaseCode] = useState<string | null>(null);
  const [selectedSymptomId, setSelectedSymptomId] = useState<string | null>(null);
  const [selectedTriageRule, setSelectedTriageRule] = useState<TriageRule | null>(null);
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);

  // Canvas & Zoom Controls
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Subcategory lookup map
  const subcategoryMap = useMemo(() => {
    const map = new Map<string, MedicalSubcategory>();
    subcategories.forEach((s) => map.set(s.code, s));
    return map;
  }, [subcategories]);

  // Available subcategories based on selectedCategory
  const availableSubcategories = useMemo(() => {
    if (!selectedCategory) return subcategories;
    return subcategories.filter((s) => s.categoryId === selectedCategory);
  }, [subcategories, selectedCategory]);

  // Disease by subcategory grouping
  const diseasesBySubcategory = useMemo(() => {
    const map = new Map<string, DiseaseCompact[]>();
    diseasesCompact.forEach((d) => {
      const list = map.get(d.subcategoryId) || [];
      list.push(d);
      map.set(d.subcategoryId, list);
    });
    return map;
  }, [diseasesCompact]);

  // Symptoms by organ system grouping
  const symptomsByOrganSystem = useMemo(() => {
    const map = new Map<string, SymptomRecord[]>();
    symptoms.forEach((s) => {
      const list = map.get(s.organSystem) || [];
      list.push(s);
      map.set(s.organSystem, list);
    });
    return map;
  }, [symptoms]);

  // Disease by triage tier grouping
  const diseasesByTriage = useMemo(() => {
    const map = new Map<string, DiseaseCompact[]>();
    diseasesCompact.forEach((d) => {
      const t = d.triage || "Doctor Consultation";
      const list = map.get(t) || [];
      list.push(d);
      map.set(t, list);
    });
    return map;
  }, [diseasesCompact]);

  const toggleNode = useCallback((nodeId: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  }, []);

  const expandAll = () => {
    const newExpanded: Record<string, boolean> = {};
    if (mode === "taxonomy") {
      categories.forEach((c) => {
        newExpanded[`cat-${c.code}`] = true;
        c.subcategories.slice(0, 3).forEach((subCode) => {
          newExpanded[`sub-${subCode}`] = true;
        });
      });
    } else if (mode === "organ_system") {
      organSystems.forEach((org) => {
        newExpanded[`org-${org.id}`] = true;
      });
    } else if (mode === "triage") {
      ["Emergency", "Doctor Consultation", "Routine / Standard"].forEach((t) => {
        newExpanded[`triage-${t}`] = true;
      });
    } else if (mode === "symptom") {
      symptoms.slice(0, 15).forEach((s) => {
        newExpanded[`symp-${s.id}`] = true;
      });
    }
    setExpandedNodes(newExpanded);
  };

  const collapseAll = () => {
    setExpandedNodes({});
  };

  // Search & Auto Expansion
  useEffect(() => {
    if (!searchQuery.trim()) {
      setHighlightedNodeId(null);
      return;
    }
    const q = searchQuery.toLowerCase();
    const newExpanded: Record<string, boolean> = {};

    if (mode === "taxonomy") {
      categories.forEach((c) => {
        const catMatch = c.name.toLowerCase().includes(q) || c.code.includes(q);
        let subMatch = false;

        c.subcategories.forEach((subCode) => {
          const sub = subcategoryMap.get(subCode);
          if (sub) {
            const isSubMatched = sub.name.toLowerCase().includes(q) || sub.code.includes(q);
            const diseases = diseasesBySubcategory.get(subCode) || [];
            const matchedDisease = diseases.find((d) => d.name.toLowerCase().includes(q) || d.code.includes(q));

            if (isSubMatched || matchedDisease) {
              subMatch = true;
              newExpanded[`sub-${subCode}`] = true;
              if (matchedDisease) {
                setHighlightedNodeId(`dis-${matchedDisease.code}`);
              }
            }
          }
        });

        if (catMatch || subMatch) {
          newExpanded[`cat-${c.code}`] = true;
        }
      });
    } else if (mode === "symptom") {
      const matchSymp = symptoms.find((s) => s.name.toLowerCase().includes(q));
      if (matchSymp) {
        newExpanded[`symp-${matchSymp.id}`] = true;
        setHighlightedNodeId(`symp-${matchSymp.id}`);
      }
    } else if (mode === "organ_system") {
      organSystems.forEach((org) => {
        const symps = symptomsByOrganSystem.get(org.name) || [];
        if (org.name.toLowerCase().includes(q) || symps.some((s) => s.name.toLowerCase().includes(q))) {
          newExpanded[`org-${org.id}`] = true;
        }
      });
    }

    setExpandedNodes((prev) => ({ ...prev, ...newExpanded }));
  }, [searchQuery, mode, categories, subcategoryMap, diseasesBySubcategory, symptoms, organSystems, symptomsByOrganSystem]);

  // Initial select
  useEffect(() => {
    if (initialSelectedId) {
      const d = diseasesCompact.find((item) => item.code === initialSelectedId || item.id === initialSelectedId);
      if (d) {
        setSelectedDiseaseCode(d.code);
        setHighlightedNodeId(`dis-${d.code}`);
        setExpandedNodes((prev) => ({
          ...prev,
          [`cat-${d.categoryId}`]: true,
          [`sub-${d.subcategoryId}`]: true,
        }));
      }
    }
  }, [initialSelectedId, diseasesCompact]);

  // Path Finder Execution
  const executePathFinder = async () => {
    if (!pathStart || !pathEnd) return;
    setIsPathLoading(true);
    try {
      const res = await fetch(`/api/medical/path?start=${encodeURIComponent(pathStart)}&end=${encodeURIComponent(pathEnd)}`);
      const data = await res.json();
      if (data.success) {
        setPathResult(data.result);
      }
    } catch (err) {
      console.error("Path error:", err);
    } finally {
      setIsPathLoading(false);
    }
  };

  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      if (selectedCategory && cat.code !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const catMatch = cat.name.toLowerCase().includes(q) || cat.code.toLowerCase().includes(q);
        const hasSubMatch = cat.subcategories.some((subCode) => {
          const sub = subcategoryMap.get(subCode);
          if (!sub) return false;
          if (sub.name.toLowerCase().includes(q) || sub.code.toLowerCase().includes(q)) return true;
          const dis = diseasesBySubcategory.get(subCode) || [];
          return dis.some((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q));
        });
        return catMatch || hasSubMatch;
      }
      return true;
    });
  }, [categories, selectedCategory, searchQuery, subcategoryMap, diseasesBySubcategory]);

  const filteredSymptoms = useMemo(() => {
    return symptoms.filter((s) => {
      if (selectedOrganSystem && s.organSystem !== selectedOrganSystem) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.organSystem.toLowerCase().includes(q) ||
          s.urgencyTier.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [symptoms, selectedOrganSystem, searchQuery]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  };

  const handleDiseaseClick = (code: string) => {
    setSelectedDiseaseCode(code);
    setHighlightedNodeId(`dis-${code}`);
  };

  const handleSymptomClick = (idOrName: string) => {
    const s = symptoms.find(
      (item) => item.id === idOrName || item.name.toLowerCase() === idOrName.toLowerCase()
    );
    if (s) {
      setSelectedSymptomId(s.id);
      setHighlightedNodeId(`symp-${s.id}`);
    } else {
      const generatedId = idOrName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
      setSelectedSymptomId(generatedId);
      setHighlightedNodeId(`symp-${generatedId}`);
    }
  };

  const handleTriageClick = (tier: string) => {
    const rule = triageRules.find((r) => r.triageRecommendation.toLowerCase() === tier.toLowerCase());
    if (rule) setSelectedTriageRule(rule);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full flex flex-col bg-slate-950 text-slate-100 select-none overflow-hidden ${
        isFullscreen ? "h-screen z-50 fixed inset-0" : "h-[calc(100vh-4rem)] min-h-[680px] rounded-2xl border border-slate-800 shadow-2xl"
      }`}
    >
      {/* Top Toolbar */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Left: Mode Switcher (Renamed strictly as per specification) */}
        <div className="flex items-center gap-1 p-1 bg-slate-950/80 rounded-xl border border-slate-800 overflow-x-auto">
          <button
            onClick={() => setMode("taxonomy")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              mode === "taxonomy"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Disease Taxonomy</span>
          </button>
          <button
            onClick={() => setMode("symptom")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              mode === "symptom"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Symptom Explorer</span>
          </button>
          <button
            onClick={() => setMode("triage")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              mode === "triage"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Clinical Triage</span>
          </button>
          <button
            onClick={() => setMode("organ_system")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              mode === "organ_system"
                ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Organ System</span>
          </button>
          <button
            onClick={() => setMode("graph")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              mode === "graph"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Knowledge Graph</span>
          </button>
        </div>

        {/* Center: Search input */}
        <div className="flex-1 max-w-xs relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nodes..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        {/* Right Tools: Path Finder, Filters, Depth, Research Mode, Zoom */}
        <div className="flex items-center gap-1.5">
          {/* Path Finder Launcher */}
          <button
            onClick={() => setShowPathFinder(true)}
            title="Find Connection (Shortest Knowledge Path)"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-950/80 text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition"
          >
            <Route className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Path Finder</span>
          </button>

          {/* Research Mode Toggle */}
          <button
            onClick={() => setIsResearchMode(!isResearchMode)}
            title="Toggle Research / Developer Mode"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              isResearchMode
                ? "bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-sm"
                : "bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{isResearchMode ? "Research ON" : "Research Mode"}</span>
          </button>

          {/* Relationship Depth (for Knowledge Graph mode) */}
          {mode === "graph" && (
            <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5 text-xs">
              <span className="text-[10px] text-slate-400 px-1 font-medium">Depth:</span>
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  onClick={() => setRelationshipDepth(d as any)}
                  className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                    relationshipDepth === d ? "bg-emerald-500/30 text-emerald-300" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {d}H
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              showFilters || selectedCategory || selectedTriage
                ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                : "bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filters</span>
          </button>

          {/* Zoom controls */}
          <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5 text-slate-400">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
              title="Zoom out"
              className="p-1 hover:text-white"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1 text-slate-300 font-bold min-w-7 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))}
              title="Zoom in"
              className="p-1 hover:text-white"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              title="Reset Zoom"
              className="p-1 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white transition"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      {showFilters && (
        <div className="p-3 bg-slate-900 border-b border-slate-800 text-xs flex flex-wrap items-center gap-3 z-10 animate-fadeIn">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedSubcategory("");
              }}
              className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            >
              <option value="">All Categories (25)</option>
              {categories.map((c) => (
                <option key={c.code} value={c.code}>
                  [{c.code}] {c.name} ({c.diseasesCount})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Subcategory:</span>
            <select
              value={selectedSubcategory}
              onChange={(e) => setSelectedSubcategory(e.target.value)}
              disabled={!selectedCategory && availableSubcategories.length > 50}
              className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-500 disabled:opacity-40"
            >
              <option value="">All Subcategories</option>
              {availableSubcategories.map((s) => (
                <option key={s.code} value={s.code}>
                  [{s.code}] {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Triage:</span>
            <select
              value={selectedTriage}
              onChange={(e) => setSelectedTriage(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            >
              <option value="">All Triage Tiers</option>
              <option value="Emergency">Emergency</option>
              <option value="Doctor Consultation">Doctor Consultation</option>
              <option value="Routine / Standard">Routine / Standard</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-semibold uppercase text-[10px]">Severity:</span>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            >
              <option value="">All Severity Tiers</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          {(selectedCategory || selectedSubcategory || selectedTriage || selectedSeverity || selectedOrganSystem) && (
            <button
              onClick={() => {
                setSelectedCategory("");
                setSelectedSubcategory("");
                setSelectedTriage("");
                setSelectedSeverity("");
                setSelectedOrganSystem("");
              }}
              className="text-cyan-400 hover:underline text-[11px] font-medium"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Path Finder Modal Dialog */}
      {showPathFinder && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-40 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  Find Connection (Shortest Knowledge Path)
                </h3>
              </div>
              <button
                onClick={() => setShowPathFinder(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Compute the shortest actual graph path between two diseases, symptoms, or medical categories based on validated dataset co-occurrences.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Start Entity (Name or Code):
                </label>
                <input
                  type="text"
                  value={pathStart}
                  onChange={(e) => setPathStart(e.target.value)}
                  placeholder="e.g. Tuberculosis"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Target Entity (Name or Code):
                </label>
                <input
                  type="text"
                  value={pathEnd}
                  onChange={(e) => setPathEnd(e.target.value)}
                  placeholder="e.g. Cough or Bronchitis"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              onClick={executePathFinder}
              disabled={!pathStart || !pathEnd || isPathLoading}
              className="w-full py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition disabled:opacity-40"
            >
              {isPathLoading ? "Calculating Graph Path..." : "Calculate Shortest Knowledge Path"}
            </button>

            {/* Path Result Display */}
            {pathResult && (
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">
                    Path Result: {pathResult.found ? "Connected" : "No Connection Found"}
                  </span>
                  <span className="text-[11px] font-mono text-cyan-400">
                    {pathResult.path.length} Nodes
                  </span>
                </div>
                <p className="text-xs text-slate-400">{pathResult.explanation}</p>

                {pathResult.path.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {pathResult.path.map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 font-semibold flex items-center gap-1.5">
                          <span className="text-[10px] text-cyan-400 font-mono">[{step.type}]</span>
                          <span>{step.label}</span>
                        </div>
                        {idx < pathResult.path.length - 1 && (
                          <div className="flex items-center gap-1 text-[10px] font-mono text-amber-400">
                            <span>{step.relationshipToNext || "→"}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Canvas Area */}
      <div
        ref={canvasRef}
        className="flex-1 overflow-auto relative p-6 sm:p-10 custom-scrollbar bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]"
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
            transition: "transform 0.15s ease-out",
          }}
          className="min-w-fit space-y-6 pb-20"
        >
          {mode === "taxonomy" && (
            <TaxonomyTreeRenderer
              categories={filteredCategories}
              subcategoryMap={subcategoryMap}
              diseasesBySubcategory={diseasesBySubcategory}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              onSelectDisease={handleDiseaseClick}
              onSelectSymptom={handleSymptomClick}
              highlightedNodeId={highlightedNodeId}
              selectedSubcategoryFilter={selectedSubcategory}
              selectedTriageFilter={selectedTriage}
              selectedSeverityFilter={selectedSeverity}
              isResearchMode={isResearchMode}
            />
          )}

          {mode === "symptom" && (
            <SymptomTreeRenderer
              symptoms={filteredSymptoms}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              onSelectDisease={handleDiseaseClick}
              onSelectSymptom={handleSymptomClick}
              highlightedNodeId={highlightedNodeId}
              isResearchMode={isResearchMode}
            />
          )}

          {mode === "triage" && (
            <TriageTreeRenderer
              triageRules={triageRules}
              diseasesByTriage={diseasesByTriage}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              onSelectDisease={handleDiseaseClick}
              onSelectTriage={handleTriageClick}
              onSelectSymptom={handleSymptomClick}
              selectedTriageFilter={selectedTriage}
              isResearchMode={isResearchMode}
            />
          )}

          {mode === "organ_system" && (
            <OrganSystemTreeRenderer
              organSystems={organSystems}
              symptomsByOrganSystem={symptomsByOrganSystem}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              onSelectDisease={handleDiseaseClick}
              onSelectSymptom={handleSymptomClick}
              isResearchMode={isResearchMode}
            />
          )}

          {mode === "graph" && (
            <GraphExplorerRenderer
              categories={categories}
              symptoms={symptoms}
              triageRules={triageRules}
              organSystems={organSystems}
              depth={relationshipDepth}
              onSelectDisease={handleDiseaseClick}
              onSelectSymptom={handleSymptomClick}
              isResearchMode={isResearchMode}
            />
          )}
        </div>

        {/* Minimap Widget */}
        {showMinimap && (
          <div className="absolute bottom-4 right-4 z-20 w-48 p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 backdrop-blur-md shadow-2xl space-y-2 hidden md:block">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Graph Viewport</span>
              <span className="text-cyan-400 font-mono">{Math.round(zoom * 100)}%</span>
            </div>
            <div className="h-20 bg-slate-950 rounded-lg border border-slate-800 relative overflow-hidden flex items-center justify-center p-1.5">
              <div className="w-full h-full border border-cyan-500/40 rounded bg-cyan-500/10 flex flex-col justify-around p-1">
                <div className="h-1 bg-cyan-400/60 rounded-full w-3/4"></div>
                <div className="h-1 bg-indigo-400/60 rounded-full w-1/2 ml-2"></div>
                <div className="h-1 bg-purple-400/60 rounded-full w-2/3 ml-4"></div>
              </div>
            </div>
            <div className="text-[9px] text-slate-500 flex justify-between">
              <span>{categories.length} Categories</span>
              <span>8.7k Diseases</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="p-2.5 bg-slate-900/90 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between z-20">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>Knowledge Graph V2 Active</span>
          </span>
          <span>8,724 Diseases</span>
          <span>377 Symptoms</span>
          <span>25 Categories</span>
          {isResearchMode && (
            <span className="px-2 py-0.2 rounded bg-purple-500/20 text-purple-300 font-mono text-[10px]">
              RESEARCH MODE ACTIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-500">Edge Tooltip: Hover to inspect Dataset Association &amp; Prevalence %</span>
        </div>
      </div>

      {/* Detail Drawers */}
      <DiseaseDetailDrawer
        diseaseCode={selectedDiseaseCode}
        onClose={() => setSelectedDiseaseCode(null)}
        onSelectSymptom={handleSymptomClick}
        onSelectDisease={handleDiseaseClick}
      />
      <SymptomDetailDrawer
        symptomId={selectedSymptomId}
        onClose={() => setSelectedSymptomId(null)}
        onSelectDisease={handleDiseaseClick}
        onSelectSymptom={handleSymptomClick}
      />
      <TriageDetailDrawer
        rule={selectedTriageRule}
        onClose={() => setSelectedTriageRule(null)}
        onSelectDisease={handleDiseaseClick}
      />
    </div>
  );
}

// -------------------------------------------------------------
// MODE 1: TAXONOMY TREE RENDERER
// -------------------------------------------------------------
function TaxonomyTreeRenderer({
  categories,
  subcategoryMap,
  diseasesBySubcategory,
  expandedNodes,
  toggleNode,
  onSelectDisease,
  onSelectSymptom,
  highlightedNodeId,
  selectedSubcategoryFilter,
  selectedTriageFilter,
  selectedSeverityFilter,
  isResearchMode,
}: {
  categories: MedicalCategory[];
  subcategoryMap: Map<string, MedicalSubcategory>;
  diseasesBySubcategory: Map<string, DiseaseCompact[]>;
  expandedNodes: Record<string, boolean>;
  toggleNode: (id: string) => void;
  onSelectDisease: (code: string) => void;
  onSelectSymptom: (name: string) => void;
  highlightedNodeId: string | null;
  selectedSubcategoryFilter: string;
  selectedTriageFilter: string;
  selectedSeverityFilter: string;
  isResearchMode: boolean;
}) {
  return (
    <div className="space-y-4">
      {/* ROOT NODE */}
      <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-900/50 via-indigo-900/50 to-slate-900 rounded-xl border border-cyan-500/40 shadow-lg shadow-cyan-950/50">
        <Compass className="w-5 h-5 text-cyan-400" />
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide">
            ROOT: Medical Knowledge Taxonomy
          </h2>
          <p className="text-[10px] text-cyan-300/80 font-mono">
            {categories.length} Categories · 407 Subcategories · 8,724 Coded Diseases
          </p>
        </div>
      </div>

      {/* CATEGORY NODES */}
      <div className="pl-6 border-l-2 border-slate-800 space-y-3">
        {categories.map((cat) => {
          const catKey = `cat-${cat.code}`;
          const isCatExpanded = expandedNodes[catKey] || false;

          return (
            <div key={cat.code} className="space-y-2">
              <div
                onClick={() => toggleNode(catKey)}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  isCatExpanded
                    ? "bg-slate-900/90 border-cyan-500/40 shadow-md shadow-cyan-950/30"
                    : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded bg-slate-800 text-slate-300 group-hover:text-cyan-400 transition">
                    {isCatExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                    CAT {cat.code}
                  </span>
                  <span className="text-sm font-bold text-slate-200 group-hover:text-white transition">
                    {cat.name}
                  </span>
                  {isResearchMode && (
                    <span className="text-[9px] font-mono text-purple-400 bg-purple-950/40 px-1.5 py-0.2 rounded">
                      [RANGE: {cat.ontologyRange || "N/A"}]
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400 font-medium">
                    {cat.subcategories.length} Subcategories
                  </span>
                  <span className="font-mono font-bold text-cyan-300 bg-slate-800/60 px-2 py-0.5 rounded-full">
                    {cat.diseasesCount} Diseases
                  </span>
                </div>
              </div>

              {/* SUBCATEGORIES */}
              {isCatExpanded && (
                <div className="pl-6 border-l-2 border-cyan-900/40 space-y-2 animate-fadeIn">
                  {cat.subcategories
                    .filter((subCode) => (selectedSubcategoryFilter ? subCode === selectedSubcategoryFilter : true))
                    .map((subCode) => {
                      const sub = subcategoryMap.get(subCode);
                      if (!sub) return null;
                      const subKey = `sub-${sub.code}`;
                      const isSubExpanded = expandedNodes[subKey] || false;
                      let diseases = diseasesBySubcategory.get(sub.code) || [];

                      if (selectedTriageFilter) {
                        diseases = diseases.filter((d) => d.triage === selectedTriageFilter);
                      }
                      if (selectedSeverityFilter) {
                        diseases = diseases.filter((d) => d.severity === selectedSeverityFilter);
                      }

                      return (
                        <div key={sub.code} className="space-y-1.5">
                          <div
                            onClick={() => toggleNode(subKey)}
                            className={`flex items-center justify-between p-2.5 rounded-lg border transition cursor-pointer ${
                              isSubExpanded
                                ? "bg-slate-900/80 border-indigo-500/40"
                                : "bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/60"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="p-0.5 rounded text-slate-400">
                                {isSubExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                              </div>
                              <span className="font-mono text-[11px] text-indigo-400">
                                [{sub.code}]
                              </span>
                              <span className="text-xs font-semibold text-slate-300">
                                {sub.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {diseases.length} diseases
                            </span>
                          </div>

                          {/* DISEASES LIST UNDER SUBCATEGORY */}
                          {isSubExpanded && (
                            <div className="pl-6 border-l-2 border-indigo-900/40 py-1 space-y-1.5 animate-fadeIn">
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {diseases.map((disease) => {
                                  const isEmergency = disease.triage?.toLowerCase().includes("emergency");
                                  const isHighlighted = highlightedNodeId === `dis-${disease.code}`;

                                  return (
                                    <div
                                      key={disease.code}
                                      onClick={() => onSelectDisease(disease.code)}
                                      className={`p-2.5 rounded-lg border transition cursor-pointer group space-y-1 ${
                                        isHighlighted
                                          ? "bg-cyan-950/80 border-cyan-400 ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-950"
                                          : "bg-slate-900/60 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/60"
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-[10px] font-mono text-cyan-400 font-bold">
                                          {disease.code}
                                        </span>
                                        <span
                                          className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                            isEmergency
                                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                              : "bg-blue-500/20 text-blue-300"
                                          }`}
                                        >
                                          {disease.triage}
                                        </span>
                                      </div>
                                      <h4 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 truncate">
                                        {disease.name}
                                      </h4>
                                      {disease.primarySymptoms && disease.primarySymptoms.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                          {disease.primarySymptoms.map((symp, sIdx) => (
                                            <span
                                              key={sIdx}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                onSelectSymptom(symp);
                                              }}
                                              title={`Relationship: Disease HAS_SYMPTOM (${symp})\nSource: Master Disease Catalog\nDataset Association / Prevalence`}
                                              className="text-[9px] bg-slate-950 px-1.5 py-0.2 rounded text-slate-400 hover:text-amber-300 border border-slate-800/80 truncate max-w-[120px]"
                                            >
                                              {symp}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODE 2: SYMPTOM TREE RENDERER
// -------------------------------------------------------------
function SymptomTreeRenderer({
  symptoms,
  expandedNodes,
  toggleNode,
  onSelectDisease,
  onSelectSymptom,
  highlightedNodeId,
  isResearchMode,
}: {
  symptoms: SymptomRecord[];
  expandedNodes: Record<string, boolean>;
  toggleNode: (id: string) => void;
  onSelectDisease: (codeOrName: string) => void;
  onSelectSymptom: (id: string) => void;
  highlightedNodeId: string | null;
  isResearchMode: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-950/50 via-amber-900/30 to-slate-900 rounded-xl border border-amber-500/40 shadow-lg shadow-amber-950/50">
        <Activity className="w-5 h-5 text-amber-400" />
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide">
            ROOT: Reverse Symptom Directory &amp; Disease Mappings
          </h2>
          <p className="text-[10px] text-amber-300/80 font-mono">
            {symptoms.length} Clinical Symptoms → Associated Disease Conditions
          </p>
        </div>
      </div>

      <div className="pl-6 border-l-2 border-slate-800 space-y-3">
        {symptoms.map((symptom) => {
          const sympKey = `symp-${symptom.id}`;
          const isExpanded = expandedNodes[sympKey] || false;
          const isEmergency = symptom.urgencyTier.toLowerCase().includes("red flag") || symptom.urgencyTier.toLowerCase().includes("emergency");
          const linkedList = symptom.topLinkedDiseases || symptom.linkedDiseases || [];
          const isHighlighted = highlightedNodeId === `symp-${symptom.id}`;

          return (
            <div key={symptom.id} className="space-y-2">
              <div
                onClick={() => toggleNode(sympKey)}
                className={`group flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                  isHighlighted
                    ? "bg-amber-950/80 border-amber-400 ring-2 ring-amber-400/50"
                    : isExpanded
                    ? "bg-slate-900/90 border-amber-500/40 shadow-md shadow-amber-950/20"
                    : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded bg-slate-800 text-slate-300 group-hover:text-amber-400 transition">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                      isEmergency
                        ? "bg-red-500/20 text-red-300 border-red-500/40 animate-pulse"
                        : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {symptom.urgencyTier}
                  </span>
                  <span className="text-sm font-bold text-slate-200 capitalize group-hover:text-white transition">
                    {symptom.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400 font-medium">
                    {symptom.organSystem}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSymptom(symptom.id);
                    }}
                    className="p-1 px-2 rounded bg-slate-800 text-[10px] text-amber-300 hover:bg-amber-500/20 transition font-mono font-bold"
                  >
                    Inspect Details
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="pl-6 border-l-2 border-amber-900/40 py-1 space-y-2 animate-fadeIn">
                  <div className="text-xs font-semibold text-slate-400 mb-1 flex items-center justify-between">
                    <span>Associated Disease Conditions:</span>
                    <span className="text-[11px] font-mono text-amber-400">
                      {symptom.associatedDiseasesCount || linkedList.length} total
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {linkedList.slice(0, 24).map((d, idx) => (
                      <div
                        key={idx}
                        onClick={() => onSelectDisease(d.code || d.name)}
                        title={`Relationship: Symptom ASSOCIATED_WITH (${d.name})\nDataset Prevalence: ${d.frequency != null ? `${d.frequency}%` : "Mapped"}\nSource: Master Disease Catalog`}
                        className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                            {d.name}
                          </span>
                          {d.frequency != null && (
                            <span className="font-mono text-xs font-bold text-amber-400">
                              {d.frequency}%
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {d.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODE 3: TRIAGE TREE RENDERER
// -------------------------------------------------------------
function TriageTreeRenderer({
  triageRules,
  diseasesByTriage,
  expandedNodes,
  toggleNode,
  onSelectDisease,
  onSelectTriage,
  onSelectSymptom,
  selectedTriageFilter,
  isResearchMode,
}: {
  triageRules: TriageRule[];
  diseasesByTriage: Map<string, DiseaseCompact[]>;
  expandedNodes: Record<string, boolean>;
  toggleNode: (id: string) => void;
  onSelectDisease: (code: string) => void;
  onSelectTriage: (tier: string) => void;
  onSelectSymptom: (name: string) => void;
  selectedTriageFilter: string;
  isResearchMode: boolean;
}) {
  const triageTiers = [
    {
      id: "Emergency",
      title: "Emergency / Immediate Attention",
      desc: "Critical life-threatening conditions requiring emergency resuscitation and immediate transfer.",
      color: "from-red-950/60 to-slate-900 border-red-500/40 text-red-300",
      icon: ShieldAlert,
    },
    {
      id: "Doctor Consultation",
      title: "Doctor Consultation / Specialist Evaluation",
      desc: "Physician clinical evaluation, diagnostic workup, and targeted therapeutic prescription.",
      color: "from-blue-950/60 to-slate-900 border-blue-500/40 text-blue-300",
      icon: Stethoscope,
    },
    {
      id: "Routine / Standard",
      title: "Routine / Outpatient Standard Care",
      desc: "Standard preventive care, monitoring, and lifestyle maintenance.",
      color: "from-teal-950/60 to-slate-900 border-teal-500/40 text-teal-300",
      icon: Activity,
    },
  ];

  const filteredTiers = triageTiers.filter((t) => (selectedTriageFilter ? t.id === selectedTriageFilter : true));

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-950/50 via-slate-900 to-slate-900 rounded-xl border border-red-500/40 shadow-lg shadow-red-950/50">
        <ShieldAlert className="w-5 h-5 text-red-400" />
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide">
            ROOT: Clinical Triage &amp; Management Protocols
          </h2>
          <p className="text-[10px] text-red-300/80 font-mono">
            Triage Severity Escalation → Diseases → Clinical Benchmark Rules
          </p>
        </div>
      </div>

      <div className="pl-6 border-l-2 border-slate-800 space-y-4">
        {filteredTiers.map((tier) => {
          const tierKey = `triage-${tier.id}`;
          const isExpanded = expandedNodes[tierKey] || false;
          const TierIcon = tier.icon;
          const matchingDiseases = diseasesByTriage.get(tier.id) || [];
          const matchingRules = triageRules.filter((r) => r.triageRecommendation.toLowerCase().includes(tier.id.toLowerCase().split(" ")[0]));

          return (
            <div key={tier.id} className="space-y-2">
              <div
                onClick={() => toggleNode(tierKey)}
                className={`group flex items-center justify-between p-3.5 rounded-xl border transition cursor-pointer bg-gradient-to-r ${tier.color}`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded bg-slate-900 text-slate-300 group-hover:text-white transition">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <TierIcon className="w-5 h-5" />
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">
                      {tier.title}
                    </h3>
                    <p className="text-xs text-slate-400">{tier.desc}</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold bg-slate-950/80 px-2.5 py-1 rounded-full border border-slate-800">
                  {matchingDiseases.length} Diseases
                </span>
              </div>

              {isExpanded && (
                <div className="pl-6 border-l-2 border-slate-800 py-2 space-y-4 animate-fadeIn">
                  {matchingRules.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Benchmark Protocols ({matchingRules.length}):
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {matchingRules.map((rule, idx) => (
                          <div
                            key={idx}
                            onClick={() => onSelectTriage(rule.triageRecommendation)}
                            className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-200">
                                {rule.condition}
                              </span>
                              <span className="text-[10px] font-mono text-cyan-400">
                                SpO2: {rule.avgSpO2Pct}% · HR: {rule.avgHeartRateBpm}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2">
                              {rule.clinicalManagementProtocol}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Diseases ({matchingDiseases.length}):
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-96 overflow-y-auto pr-1">
                      {matchingDiseases.slice(0, 48).map((d) => (
                        <div
                          key={d.code}
                          onClick={() => onSelectDisease(d.code)}
                          className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-800/40 transition cursor-pointer group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] text-cyan-400">
                              {d.code}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {d.severity}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 block truncate">
                            {d.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODE 4: ORGAN SYSTEM TREE RENDERER
// -------------------------------------------------------------
function OrganSystemTreeRenderer({
  organSystems,
  symptomsByOrganSystem,
  expandedNodes,
  toggleNode,
  onSelectDisease,
  onSelectSymptom,
  isResearchMode,
}: {
  organSystems: OrganSystemRecord[];
  symptomsByOrganSystem: Map<string, SymptomRecord[]>;
  expandedNodes: Record<string, boolean>;
  toggleNode: (id: string) => void;
  onSelectDisease: (code: string) => void;
  onSelectSymptom: (id: string) => void;
  isResearchMode: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-950/50 via-slate-900 to-slate-900 rounded-xl border border-purple-500/40 shadow-lg shadow-purple-950/50">
        <HeartPulse className="w-5 h-5 text-purple-400" />
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide">
            ROOT: Anatomical &amp; Organ-System Classification
          </h2>
          <p className="text-[10px] text-purple-300/80 font-mono">
            9 Organ Systems → Clinical Symptoms → Associated Pathologies
          </p>
        </div>
      </div>

      <div className="pl-6 border-l-2 border-slate-800 space-y-3">
        {organSystems.map((org) => {
          const orgKey = `org-${org.id}`;
          const isExpanded = expandedNodes[orgKey] || false;
          const symps = symptomsByOrganSystem.get(org.name) || [];

          return (
            <div key={org.id} className="space-y-2">
              <div
                onClick={() => toggleNode(orgKey)}
                className={`group flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                  isExpanded
                    ? "bg-slate-900/90 border-purple-500/40 shadow-md shadow-purple-950/20"
                    : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded bg-slate-800 text-slate-300 group-hover:text-purple-400 transition">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <HeartPulse className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-bold text-slate-200 group-hover:text-white transition">
                    {org.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-400 font-mono">
                    {org.totalOccurrences.toLocaleString()} occurrences
                  </span>
                  <span className="font-mono font-bold text-purple-300 bg-slate-800/60 px-2 py-0.5 rounded-full">
                    {symps.length} Symptoms
                  </span>
                </div>
              </div>

              {isExpanded && (
                <div className="pl-6 border-l-2 border-purple-900/40 py-1 space-y-2 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {symps.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => onSelectSymptom(s.id)}
                        className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-purple-500/40 hover:bg-slate-800/40 transition cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-200 group-hover:text-purple-300 capitalize truncate">
                            {s.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {s.populationPrevalencePct}%
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          {s.diagnosticSpecificity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODE 5: GRAPH EXPLORER RENDERER (With 1-Hop, 2-Hop, 3-Hop depth)
// -------------------------------------------------------------
function GraphExplorerRenderer({
  categories,
  symptoms,
  triageRules,
  organSystems,
  depth,
  onSelectDisease,
  onSelectSymptom,
  isResearchMode,
}: {
  categories: MedicalCategory[];
  symptoms: SymptomRecord[];
  triageRules: TriageRule[];
  organSystems: OrganSystemRecord[];
  depth: 1 | 2 | 3;
  onSelectDisease: (code: string) => void;
  onSelectSymptom: (id: string) => void;
  isResearchMode: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]?.code || "01");

  const activeCategory = categories.find((c) => c.code === selectedCategory) || categories[0];
  const relatedSymptoms = symptoms.filter((s) => s.linkedDiseases?.some((d) => d.category === activeCategory?.name)).slice(0, depth === 1 ? 10 : depth === 2 ? 20 : 30);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Network className="w-4 h-4 text-emerald-400" />
            <span>Interactive Multi-Hop Knowledge Graph Explorer</span>
          </h3>
          <p className="text-xs text-slate-400">
            Current Depth: <strong className="text-emerald-400">{depth}-Hop</strong> ({depth === 1 ? "Direct connections" : depth === 2 ? "Extended neighborhood" : "Wide domain graph"}).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold">Cluster Focus:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
          >
            {categories.map((c) => (
              <option key={c.code} value={c.code}>
                [{c.code}] {c.name} ({c.diseasesCount} diseases)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative p-8 bg-slate-950/80 rounded-2xl border border-slate-800 min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="relative z-10 flex flex-col items-center gap-8 max-w-4xl w-full">
          {/* Top Row: Organ Systems */}
          <div className="flex flex-wrap justify-center gap-3">
            {organSystems.slice(0, depth >= 2 ? 6 : 4).map((org) => (
              <div
                key={org.id}
                title="Relationship: BELONGS_TO_ORGAN_SYSTEM"
                className="px-3 py-1.5 rounded-full bg-purple-950/40 border border-purple-500/30 text-[11px] font-semibold text-purple-300 shadow-md flex items-center gap-1.5"
              >
                <HeartPulse className="w-3 h-3 text-purple-400" />
                <span>{org.name}</span>
              </div>
            ))}
          </div>

          {/* Central Category Node */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border-2 border-cyan-500/60 shadow-2xl text-center space-y-2 max-w-md animate-pulse">
            <span className="text-xs font-mono font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30">
              CATEGORY [{activeCategory?.code}]
            </span>
            <h2 className="text-lg font-bold text-white">{activeCategory?.name}</h2>
            <div className="flex justify-center gap-4 text-xs text-slate-300 font-mono">
              <span>{activeCategory?.subcategoriesCount} Subcategories</span>
              <span>•</span>
              <span>{activeCategory?.diseasesCount} Coded Diseases</span>
            </div>
          </div>

          {/* Connected Symptoms Cluster with Percentage Tooltips */}
          <div className="space-y-2 text-center w-full">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Connected Diagnostic Symptoms ({relatedSymptoms.length}):
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {relatedSymptoms.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSelectSymptom(s.id)}
                  title={`Relationship: Category/Disease HAS_SYMPTOM (${s.name})\nDataset Association / Prevalence\nSource: Master Disease Catalog`}
                  className="px-3 py-1 rounded-lg bg-slate-900/90 hover:bg-amber-500/20 border border-slate-700/80 hover:border-amber-500/40 text-xs text-slate-300 hover:text-amber-300 transition font-medium shadow-sm flex items-center gap-1.5 group"
                >
                  <Activity className="w-3 h-3 text-amber-400 group-hover:scale-110 transition" />
                  <span className="capitalize">{s.name}</span>
                  {s.populationPrevalencePct != null && (
                    <span className="text-[10px] font-mono text-amber-400 font-bold">
                      {s.populationPrevalencePct}%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Row: Triage Levels */}
          <div className="flex justify-center gap-3 pt-4 border-t border-slate-800/80 w-full">
            <div
              title="Relationship: HAS_TRIAGE -> Emergency"
              className="px-3 py-1 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-300 flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>Emergency Protocol</span>
            </div>
            <div
              title="Relationship: HAS_TRIAGE -> Doctor Consultation"
              className="px-3 py-1 rounded-lg bg-blue-950/40 border border-blue-500/30 text-xs text-blue-300 flex items-center gap-1.5"
            >
              <Stethoscope className="w-3.5 h-3.5 text-blue-400" />
              <span>Doctor Consultation</span>
            </div>
            <div
              title="Relationship: HAS_TRIAGE -> Routine Monitoring"
              className="px-3 py-1 rounded-lg bg-teal-950/40 border border-teal-500/30 text-xs text-teal-300 flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5 text-teal-400" />
              <span>Routine Monitoring</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
