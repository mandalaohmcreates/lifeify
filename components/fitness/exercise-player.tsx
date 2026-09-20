"use client";

import React, { useState, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, AlertTriangle, Loader2 } from "lucide-react";
import { ExerciseMedia, LifeifyExercise } from "@/services/fitness/types";
import { GLTFExerciseViewer } from "./3d/gltf-exercise-viewer";

interface ExercisePlayerProps {
  exercise: LifeifyExercise;
  media?: ExerciseMedia[];
  autoPlay?: boolean;
  loop?: boolean;
  height?: number | string;
  className?: string;
}

export function ExercisePlayer({
  exercise,
  media: customMedia,
  autoPlay = true,
  loop = true,
  height = 360,
  className = "",
}: ExercisePlayerProps) {
  const mediaList = customMedia || exercise.media || [];
  const primaryMedia = mediaList.find((m) => m.isPrimary) || mediaList[0];

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const mediaType = primaryMedia?.type || "GIF";
  const mediaUrl = primaryMedia?.url || `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${exercise.externalId}.gif`;
  const fallbackImage = primaryMedia?.thumbnailUrl || `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${exercise.slug}/0.jpg`;

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const restart = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className={`relative w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/10 ${className}`}
    >
      {/* Media Rendering */}
      {hasError ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900">
          <img
            src={fallbackImage}
            alt={exercise.canonicalName}
            className="max-h-full max-w-full object-contain rounded-xl opacity-60"
            onError={() => {}}
          />
          <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center p-4">
            <AlertTriangle className="w-8 h-8 text-amber-400 mb-2" />
            <p className="text-sm font-semibold text-white">{exercise.canonicalName}</p>
            <p className="text-xs text-white/50 mt-1">Showing keyframe fallback image</p>
          </div>
        </div>
      ) : mediaType === "GLB" || mediaType === "GLTF" ? (
        <GLTFExerciseViewer
          exercise={{
            id: exercise.id,
            name: exercise.canonicalName,
            category: exercise.bodyParts[0] || "Chest",
            movementPattern: exercise.movementPattern || exercise.exerciseFamily || exercise.familyId || "HORIZONTAL_PUSH",
            equipment: exercise.equipment,
            primaryMuscles: exercise.primaryMuscles,
            secondaryMuscles: exercise.secondaryMuscles,
            instructions: exercise.instructions,
            postureCue: exercise.tips[0],
          }}
          height={height}
          autoPlay={isPlaying}
        />
      ) : mediaType === "VIDEO" ? (
        <video
          ref={videoRef}
          src={mediaUrl}
          autoPlay={autoPlay}
          loop={loop}
          muted={isMuted}
          playsInline
          onLoadedData={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className="w-full h-full object-contain bg-black"
        />
      ) : (
        /* GIF or IMAGE */
        <img
          src={mediaUrl}
          alt={exercise.canonicalName}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className="w-full h-full object-contain bg-slate-900 p-2"
        />
      )}

      {/* Loading Overlay */}
      {isLoading && mediaType !== "GLB" && mediaType !== "GLTF" && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 z-20">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      )}

      {/* Player Control Overlay */}
      <div className="absolute bottom-3 left-3 right-3 z-30 flex items-center justify-between bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10">
        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            onClick={restart}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            title="Restart"
          >
            <RotateCcw size={16} />
          </button>

          {mediaType === "VIDEO" && (
            <button
              onClick={toggleMute}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            {mediaType}
          </span>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            title="Fullscreen"
          >
            <Maximize size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}