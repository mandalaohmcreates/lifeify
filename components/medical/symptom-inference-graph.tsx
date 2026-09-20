"use client";

import React, { useEffect, useRef, useState } from "react";
import type { InferenceGraph, InferenceGraphNode, InferenceGraphEdge } from "@/lib/medical/types";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface Props {
  graph: InferenceGraph;
  onSelectNode?: (node: InferenceGraphNode) => void;
}

interface LayoutNode extends InferenceGraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function SymptomInferenceGraphView({ graph, onSelectNode }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<InferenceGraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<InferenceGraphNode | null>(null);

  const layoutNodesRef = useRef<LayoutNode[]>([]);
  const animFrameRef = useRef<number | null>(null);

  // Initialize node layout positions based on node types
  useEffect(() => {
    if (!graph.nodes.length) {
      layoutNodesRef.current = [];
      return;
    }

    const width = 900;
    const height = 550;
    const centerX = width / 2;
    const centerY = height / 2;

    // Categorize nodes into topological layers:
    // Left: Patient & Symptoms
    // Mid-Left: Organ Systems
    // Mid-Right: Candidate Diseases
    // Right: Triage & Specialties
    const patientNodes = graph.nodes.filter((n) => n.type === "PATIENT");
    const symptomNodes = graph.nodes.filter((n) => n.type === "SYMPTOM");
    const organNodes = graph.nodes.filter((n) => n.type === "ORGAN_SYSTEM");
    const diseaseNodes = graph.nodes.filter((n) => n.type === "DISEASE");
    const triageNodes = graph.nodes.filter((n) => n.type === "TRIAGE");
    const specialtyNodes = graph.nodes.filter((n) => n.type === "SPECIALTY");

    const layoutNodes: LayoutNode[] = [];

    // Place patient node
    patientNodes.forEach((n) => {
      layoutNodes.push({ ...n, x: centerX - 320, y: centerY, vx: 0, vy: 0 });
    });

    // Place symptom nodes in column
    symptomNodes.forEach((n, idx) => {
      const total = symptomNodes.length;
      const spacing = Math.min(70, 360 / Math.max(1, total));
      const startY = centerY - ((total - 1) * spacing) / 2;
      layoutNodes.push({
        ...n,
        x: centerX - 180 + (idx % 2 === 0 ? -15 : 15),
        y: startY + idx * spacing,
        vx: 0,
        vy: 0,
      });
    });

    // Place organ system nodes
    organNodes.forEach((n, idx) => {
      const total = organNodes.length;
      const spacing = 80;
      const startY = centerY - ((total - 1) * spacing) / 2;
      layoutNodes.push({
        ...n,
        x: centerX - 60,
        y: startY + idx * spacing,
        vx: 0,
        vy: 0,
      });
    });

    // Place disease nodes
    diseaseNodes.forEach((n, idx) => {
      const total = diseaseNodes.length;
      const spacing = Math.min(85, 380 / Math.max(1, total));
      const startY = centerY - ((total - 1) * spacing) / 2;
      layoutNodes.push({
        ...n,
        x: centerX + 140,
        y: startY + idx * spacing,
        vx: 0,
        vy: 0,
      });
    });

    // Place triage node
    triageNodes.forEach((n) => {
      layoutNodes.push({ ...n, x: centerX + 330, y: centerY - 70, vx: 0, vy: 0 });
    });

    // Place specialty nodes
    specialtyNodes.forEach((n, idx) => {
      const total = specialtyNodes.length;
      const spacing = 70;
      const startY = centerY + 50 - ((total - 1) * spacing) / 2;
      layoutNodes.push({
        ...n,
        x: centerX + 330,
        y: startY + idx * spacing,
        vx: 0,
        vy: 0,
      });
    });

    layoutNodesRef.current = layoutNodes;

    // Simulation relaxation
    let iter = 0;
    const simulate = () => {
      if (iter > 40) return;
      iter++;

      const nodes = layoutNodesRef.current;
      const k = 0.05;

      // Gentle force repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 80) {
            const force = (80 - dist) * 0.02;
            nodes[i].vx -= (dx / dist) * force;
            nodes[i].vy -= (dy / dist) * force;
            nodes[j].vx += (dx / dist) * force;
            nodes[j].vy += (dy / dist) * force;
          }
        }
      }

      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.85;
        n.vy *= 0.85;
      });

      animFrameRef.current = requestAnimationFrame(simulate);
    };

    simulate();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [graph]);

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let renderId: number;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);
      ctx.save();

      // Pan & Zoom transform
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);

      const nodesMap = new Map<string, LayoutNode>();
      layoutNodesRef.current.forEach((n) => nodesMap.set(n.id, n));

      // Draw Edges
      graph.edges.forEach((edge) => {
        const source = nodesMap.get(edge.source);
        const target = nodesMap.get(edge.target);
        if (!source || !target) return;

        const isHighlighted =
          (selectedNode && (selectedNode.id === edge.source || selectedNode.id === edge.target)) ||
          (hoveredNode && (hoveredNode.id === edge.source || hoveredNode.id === edge.target));

        ctx.beginPath();
        if (edge.dashed) {
          ctx.setLineDash([4, 4]);
        } else {
          ctx.setLineDash([]);
        }

        ctx.strokeStyle = isHighlighted
          ? "#38bdf8"
          : edge.color
          ? `${edge.color}88`
          : "#94a3b866";
        ctx.lineWidth = isHighlighted ? 2.5 : Math.max(1, (edge.weight || 0.5) * 2.2);

        // Curved line
        const midX = (source.x + target.x) / 2;
        const midY = (source.y + target.y) / 2;
        const curveOffset = edge.type === "LOCATED_IN" ? -15 : 0;

        ctx.moveTo(source.x, source.y);
        ctx.quadraticCurveTo(midX, midY + curveOffset, target.x, target.y);
        ctx.stroke();

        // Edge Label / Percentage Badge
        if (edge.percentage || edge.label) {
          const labelText = edge.percentage ? `${edge.percentage}%` : edge.label;
          ctx.font = "bold 9px Inter, sans-serif";
          ctx.fillStyle = isHighlighted ? "#0284c7" : "#64748b";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          // Small pill background
          const textWidth = ctx.measureText(labelText).width;
          ctx.fillStyle = isHighlighted ? "#e0f2fe" : "#f1f5f9dd";
          ctx.beginPath();
          ctx.roundRect(midX - textWidth / 2 - 4, midY + curveOffset - 7, textWidth + 8, 14, 4);
          ctx.fill();

          ctx.fillStyle = isHighlighted ? "#0369a1" : "#475569";
          ctx.fillText(labelText, midX, midY + curveOffset);
        }
      });

      // Draw Nodes
      layoutNodesRef.current.forEach((node) => {
        const isSelected = selectedNode?.id === node.id;
        const isHovered = hoveredNode?.id === node.id;
        const radius = (node.size || 20) + (isSelected ? 4 : isHovered ? 2 : 0);

        // Node Glow for Top Disease or Red-Flags
        if (node.type === "DISEASE" && node.score && node.score > 70) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);
          ctx.fillStyle = "#10b98122";
          ctx.fill();
        } else if (node.urgency === "EMERGENCY" || node.urgency?.toLowerCase().includes("red")) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);
          ctx.fillStyle = "#ef444433";
          ctx.fill();
        }

        // Main Node Circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color || "#64748b";
        ctx.fill();

        // Border
        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.strokeStyle = isSelected ? "#ffffff" : "#ffffffcc";
        ctx.stroke();

        // Node Label Text
        ctx.font = isSelected ? "bold 11px Inter, sans-serif" : "500 10px Inter, sans-serif";
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        // Multiline truncate
        const maxChars = 20;
        let displayName = node.label;
        if (displayName.length > maxChars) {
          displayName = displayName.substring(0, maxChars) + "…";
        }

        // Draw shadow for text readability
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 4;
        ctx.fillText(displayName, node.x, node.y + radius + 4);
        ctx.shadowBlur = 0;

        // Subtext / Match score badge
        if (node.type === "DISEASE" && typeof node.score === "number") {
          ctx.font = "bold 9px Inter, sans-serif";
          ctx.fillStyle = "#059669";
          ctx.fillText(`${node.score}% match`, node.x, node.y + radius + 17);
        }
      });

      ctx.restore();
      renderId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(renderId);
    };
  }, [graph, pan, zoom, selectedNode, hoveredNode]);

  // Handle canvas interactions
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - pan.x) / zoom;
    const mouseY = (e.clientY - rect.top - pan.y) / zoom;

    // Check if clicked a node
    const clicked = layoutNodesRef.current.find((n) => {
      const dist = Math.hypot(n.x - mouseX, n.y - mouseY);
      return dist <= (n.size || 20);
    });

    if (clicked) {
      setSelectedNode(clicked);
      onSelectNode?.(clicked);
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    } else {
      const mouseX = (e.clientX - rect.left - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - pan.y) / zoom;

      const hovered = layoutNodesRef.current.find((n) => {
        const dist = Math.hypot(n.x - mouseX, n.y - mouseY);
        return dist <= (n.size || 20);
      });

      setHoveredNode(hovered || null);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedNode(null);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[540px] bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-border overflow-hidden select-none"
    >
      {/* Legend & Controls */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-2 rounded-lg border border-border shadow-sm text-xs">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Patient Input
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-sky-500"></span> Symptom
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span> Organ System
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Candidate Disease
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span> Specialty / Triage
        </div>
      </div>

      {/* Zoom / Pan Toolbar */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-1.5 rounded-lg border border-border shadow-sm">
        <button
          onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-ink transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.4, z - 0.2))}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-ink transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={resetView}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-ink transition-colors"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={950}
        height={540}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Selected Node Details Overlay */}
      {selectedNode && (
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 rounded-xl border border-border shadow-lg text-xs animate-fadeIn">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-ink flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: selectedNode.color || "#64748b" }}
              ></span>
              {selectedNode.label}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-slate-100 dark:bg-slate-800 text-ink-muted">
              {selectedNode.type}
            </span>
          </div>
          {selectedNode.category && (
            <p className="text-ink-muted mt-1">Category: {selectedNode.category}</p>
          )}
          {typeof selectedNode.score === "number" && (
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                Differential Match: {selectedNode.score}%
              </span>
            </div>
          )}
          {selectedNode.organSystem && (
            <p className="text-purple-600 dark:text-purple-400 mt-0.5">
              Domain: {selectedNode.organSystem} System
            </p>
          )}
          {selectedNode.urgency && (
            <p className="text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
              Urgency: {selectedNode.urgency}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
