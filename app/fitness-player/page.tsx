"use client";

import React from "react";
import { ImmersiveWorkoutPlayer3D } from "@/components/fitness/immersive-workout-player-3d";

export default function FitnessPlayerPage() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      <ImmersiveWorkoutPlayer3D onClose={() => {
        if (typeof window !== "undefined") {
          if ((window as any).ReactNativeWebView) {
            (window as any).ReactNativeWebView.postMessage("CLOSE_PLAYER");
          } else {
            window.location.href = "/app/plans/fitness";
          }
        }
      }} />
    </div>
  );
}
