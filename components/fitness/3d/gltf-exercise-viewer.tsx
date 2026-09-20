"use client";

import React, { useState, useEffect } from "react";
import { resolveExerciseDbId, getExerciseDbGifUrl } from "@/lib/fitness/exercise-db-mapper";
import { getFreeDbImageUrls } from "@/lib/fitness/free-db-mapper";

export interface Exercise3DConfig {
  id: string;
  name: string;
  category: string;
  movementPattern: string;
  equipment: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  defaultSets?: number;
  defaultReps?: string;
  defaultWeightKg?: number;
  postureCue?: string;
  vitalMp4Url?: string;
  freeExerciseDbUrl?: string;
  exerciseDbUrl?: string;
}

type ViewMode = "vital_mp4" | "free_db" | "exercise_db";

export function GLTFExerciseViewer({
  exercise,
  height = 360,
  autoPlay = true,
}: {
  exercise: Exercise3DConfig;
  height?: number | string;
  autoPlay?: boolean;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("vital_mp4");
  const [resolvedMedia, setResolvedMedia] = useState<Record<string, string>>({});
  const [imgErrorState, setImgErrorState] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    fetch(`/api/fitness/animations?exerciseId=${encodeURIComponent(exercise.id)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!mounted || !data.success) return;
        const m: Record<string, string> = {};
        if (data.media?.vital?.mp4Url) m.vital = data.media.vital.mp4Url;
        if (data.media?.freeExerciseDb?.imageUrl0) m.freeDb = data.media.freeExerciseDb.imageUrl0;
        if (data.media?.exerciseDb?.gifUrl) m.exerciseDb = data.media.exerciseDb.gifUrl;
        setResolvedMedia(m);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [exercise.id]);

  const apiId = resolveExerciseDbId(exercise.id, exercise.name);

  const vitalUrl = resolvedMedia.vital || exercise.vitalMp4Url || `/fitness-assets/vital/free/animations/0051.mp4`;

  const freeDbUrls = getFreeDbImageUrls(exercise.id, exercise.name);
  const freeDbUrl = resolvedMedia.freeDb || exercise.freeExerciseDbUrl || freeDbUrls.start;
  const freeDbAltUrl = freeDbUrls.end;

  // Server-proxied GIF URL for 100% reliable ExerciseDB GIF loading without CORS/hotlink failure
  const proxiedExerciseDbGifUrl = `/api/fitness/proxy-gif?exerciseId=${encodeURIComponent(exercise.id)}&name=${encodeURIComponent(exercise.name)}`;

  const tabs: { id: ViewMode; label: string; activeColor: string }[] = [
    { id: "vital_mp4", label: "Vital MP4 (Local)", activeColor: "bg-emerald-400 text-slate-950" },
    { id: "free_db", label: "Free DB", activeColor: "bg-sky-400 text-slate-950" },
    { id: "exercise_db", label: "ExerciseDB GIF", activeColor: "bg-purple-400 text-slate-950" },
  ];

  return (
    <div style={{ height, width: "100%", position: "relative" }} className="rounded-xl overflow-hidden bg-slate-950 border border-white/10 shadow-2xl">
      {/* Tab Selector */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-white/10 overflow-x-auto max-w-[90vw]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setViewMode(tab.id);
              setImgErrorState({});
            }}
            className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all shrink-0 ${
              viewMode === tab.id ? tab.activeColor + " shadow-md scale-105" : "text-white/50 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mode 1: Vital Animations MP4 (Local Dataset) */}
      {viewMode === "vital_mp4" && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black">
          <video
            key={vitalUrl}
            src={vitalUrl}
            autoPlay={autoPlay}
            loop
            muted
            playsInline
            controls
            className="w-full h-full object-contain"
          />
          <div className="absolute bottom-4 left-4 z-10 bg-emerald-900/80 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
            <span>📹 Local Vital Animations Pack</span>
          </div>
        </div>
      )}

      {/* Mode 2: Free Exercise DB Image */}
      {viewMode === "free_db" && (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 p-4">
          <img
            src={imgErrorState["free_db"] ? freeDbAltUrl : freeDbUrl}
            alt={exercise.name}
            className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            onError={() => {
              setImgErrorState((p) => ({ ...p, free_db: true }));
            }}
          />
          <div className="absolute bottom-4 left-4 z-10 bg-sky-900/70 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-sky-300 border border-sky-500/30">
            🏋️ Free Exercise DB (yuhonas)
          </div>
        </div>
      )}

      {/* Mode 3: ExerciseDB GIF (Server Proxied) */}
      {viewMode === "exercise_db" && (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 p-4">
          <img
            src={imgErrorState["exercise_db"] ? freeDbUrl : proxiedExerciseDbGifUrl}
            alt={exercise.name}
            className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            onError={() => {
              setImgErrorState((p) => ({ ...p, exercise_db: true }));
            }}
          />
          <div className="absolute bottom-4 left-4 z-10 bg-purple-900/70 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-purple-300 border border-purple-500/30">
            🎞️ ExerciseDB Animated GIF ({apiId})
          </div>
        </div>
      )}

      {/* Posture Cue Overlay */}
      {exercise.postureCue && (
        <div className="absolute bottom-4 right-4 z-10 pointer-events-none max-w-xs">
          <div className="bg-slate-900/90 backdrop-blur-md border border-cyan-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[11px] font-medium text-cyan-300 shadow-xl">
            <span>🎯</span>
            <span className="truncate">{exercise.postureCue}</span>
          </div>
        </div>
      )}
    </div>
  );
}