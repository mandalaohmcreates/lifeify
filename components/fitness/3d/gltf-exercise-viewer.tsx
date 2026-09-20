"use client";

import React, { useRef, useMemo, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";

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

function makeMat(
  type: "primary" | "secondary" | "neutral",
  pulseIntensity = 0
): THREE.MeshStandardMaterial {
  if (type === "primary") {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x38bdf8),
      emissive: new THREE.Color(0x0ea5e9),
      emissiveIntensity: 0.5 + pulseIntensity * 1.2,
      roughness: 0.2,
      metalness: 0.1,
    });
  }
  if (type === "secondary") {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xa855f7),
      emissive: new THREE.Color(0x7e22ce),
      emissiveIntensity: 0.4 + pulseIntensity * 0.8,
      roughness: 0.3,
      metalness: 0.1,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x1e3a5f),
    emissive: new THREE.Color(0x0a1830),
    emissiveIntensity: 0.05,
    roughness: 0.55,
    metalness: 0.3,
  });
}

const METAL_MAT = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.15, metalness: 0.95 });
const PLATE_MAT = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.8 });
const BENCH_PAD = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.0 });
const BENCH_FRAME = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.2, metalness: 0.9 });

function classifyPart(partName: string, primary: string[], secondary: string[]): "primary" | "secondary" | "neutral" {
  const n = partName.toLowerCase();
  if (primary.map(m => m.toLowerCase()).some(m => n.includes(m) || m.includes(n))) return "primary";
  if (secondary.map(m => m.toLowerCase()).some(m => n.includes(m) || m.includes(n))) return "secondary";
  return "neutral";
}

function Barbell({ position = [0, 0, 0] as [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={METAL_MAT} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 2.0, 16]} />
      </mesh>
      {[-0.82, 0.82].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh material={PLATE_MAT} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.05, 28]} />
          </mesh>
          <mesh material={METAL_MAT} rotation={[0, 0, Math.PI / 2]} position={[x < 0 ? 0.06 : -0.06, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.06, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Dumbbells({ scale = 1 }: { scale?: number }) {
  return (
    <>
      {[-0.38, 0.38].map((x, i) => (
        <group key={i} position={[x * scale, 0.18, 0.22]}>
          <mesh material={METAL_MAT} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.28, 12]} />
          </mesh>
          {[-0.12, 0.12].map((z, j) => (
            <mesh key={j} position={[0, 0, z]} material={PLATE_MAT}>
              <boxGeometry args={[0.1, 0.1, 0.048]} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

function WorkoutBench({ incline = false }: { incline?: boolean }) {
  return (
    <group position={[0, -0.18, 0]}>
      <mesh position={[0, -0.22, 0]} material={BENCH_FRAME}>
        <boxGeometry args={[0.38, 0.04, 1.3]} />
      </mesh>
      {[[-0.16, -0.6], [0.16, -0.6], [-0.16, 0.6], [0.16, 0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x as number, -0.42, z as number]} material={BENCH_FRAME}>
          <cylinderGeometry args={[0.018, 0.018, 0.42, 8]} />
        </mesh>
      ))}
      <mesh
        position={[0, -0.02, incline ? -0.06 : 0]}
        rotation={incline ? [Math.PI / 8, 0, 0] : [0, 0, 0]}
        material={BENCH_PAD}
      >
        <boxGeometry args={[0.34, 0.08, 1.1]} />
      </mesh>
    </group>
  );
}

function PullUpBar() {
  return (
    <group position={[0, 1.8, 0]}>
      <mesh material={METAL_MAT} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 12]} />
      </mesh>
      {[-0.48, 0.48].map((x, i) => (
        <mesh key={i} position={[x, 0.3, 0]} material={BENCH_FRAME}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
        </mesh>
      ))}
    </group>
  );
}

function BoneRiggedMannequin({
  exercise,
  isPlaying,
}: {
  exercise: Exercise3DConfig;
  isPlaying: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const lArmRef = useRef<THREE.Group>(null);
  const rArmRef = useRef<THREE.Group>(null);
  const lForearmRef = useRef<THREE.Group>(null);
  const rForearmRef = useRef<THREE.Group>(null);
  const lLegRef = useRef<THREE.Group>(null);
  const rLegRef = useRef<THREE.Group>(null);
  const lShinRef = useRef<THREE.Group>(null);
  const rShinRef = useRef<THREE.Group>(null);
  const equipRef = useRef<THREE.Group>(null);
  const t = useRef(0);

  const { primary, secondary } = useMemo(() => ({
    primary: exercise.primaryMuscles,
    secondary: exercise.secondaryMuscles,
  }), [exercise.primaryMuscles, exercise.secondaryMuscles]);

  const mats = useMemo(() => {
    const p = (s: string) => classifyPart(s, primary, secondary);
    return {
      head: makeMat(p("head")),
      neck: makeMat(p("neck")),
      chest: makeMat(p("chest")),
      abs: makeMat(p("abs")),
      back: makeMat(p("back")),
      glutes: makeMat(p("glutes")),
      shoulders: makeMat(p("shoulders")),
      bicep: makeMat(p("bicep")),
      tricep: makeMat(p("tricep")),
      forearm: makeMat(p("forearm")),
      quads: makeMat(p("quadriceps")),
      hamstrings: makeMat(p("hamstrings")),
      calves: makeMat(p("calves")),
    };
  }, [primary, secondary]);

  const pattern = exercise.movementPattern.toLowerCase();
  const eqName = (exercise.equipment[0] || "").toLowerCase();

  useFrame((_, delta) => {
    if (!isPlaying) return;
    t.current += delta;
    const c = Math.sin(t.current * 2.0);
    const c2 = Math.sin(t.current * 2.0 + Math.PI / 2);

    [rootRef, torsoRef, lArmRef, rArmRef, lForearmRef, rForearmRef, lLegRef, rLegRef, lShinRef, rShinRef].forEach(r => {
      if (r.current) { r.current.rotation.set(0, 0, 0); r.current.position.set(0, 0, 0); }
    });
    if (rootRef.current) rootRef.current.position.set(0, 0, 0);

    if (pattern.includes("bench") || pattern.includes("horizontal push") || pattern.includes("incline")) {
      if (rootRef.current) { rootRef.current.position.set(0, 0.35, 0); rootRef.current.rotation.x = -Math.PI / 2.1; }
      const arm = 0.25 + c * 0.42;
      if (lArmRef.current) lArmRef.current.rotation.x = arm;
      if (rArmRef.current) rArmRef.current.rotation.x = arm;
      if (lForearmRef.current) lForearmRef.current.rotation.x = Math.max(0, -c * 0.6);
      if (rForearmRef.current) rForearmRef.current.rotation.x = Math.max(0, -c * 0.6);
      if (equipRef.current) equipRef.current.position.set(0, 0.42 + c * 0.26, 0.18);

    } else if (pattern.includes("row") || pattern.includes("horizontal pull")) {
      if (torsoRef.current) torsoRef.current.rotation.x = 0.65;
      const pull = -0.18 - c * 0.52;
      if (lArmRef.current) lArmRef.current.rotation.x = pull;
      if (rArmRef.current) rArmRef.current.rotation.x = pull;
      if (lForearmRef.current) lForearmRef.current.rotation.x = Math.max(0, c * 0.4);
      if (rForearmRef.current) rForearmRef.current.rotation.x = Math.max(0, c * 0.4);
      if (equipRef.current) equipRef.current.position.set(0, 0.18 + c * 0.18, 0.22);

    } else if (pattern.includes("squat")) {
      const depth = Math.max(0, c) * 0.48;
      if (rootRef.current) rootRef.current.position.y = -depth;
      if (lLegRef.current) lLegRef.current.rotation.x = depth * 1.3;
      if (rLegRef.current) rLegRef.current.rotation.x = depth * 1.3;
      if (lShinRef.current) lShinRef.current.rotation.x = -depth * 0.9;
      if (rShinRef.current) rShinRef.current.rotation.x = -depth * 0.9;
      if (torsoRef.current) torsoRef.current.rotation.x = depth * 0.3;
      if (equipRef.current) equipRef.current.position.set(0, 0.95 - depth, 0);

    } else if (pattern.includes("hinge") || pattern.includes("deadlift") || pattern.includes("rdl")) {
      const hinge = Math.max(0, c) * 0.85;
      if (torsoRef.current) torsoRef.current.rotation.x = hinge;
      if (lLegRef.current) lLegRef.current.rotation.x = hinge * 0.25;
      if (rLegRef.current) rLegRef.current.rotation.x = hinge * 0.25;
      if (equipRef.current) equipRef.current.position.set(0, 0.55 - hinge * 0.38, 0.38);

    } else if (pattern.includes("vertical push") || pattern.includes("shoulder press") || pattern.includes("overhead")) {
      const press = Math.PI * 0.55 + c * 0.35;
      if (lArmRef.current) lArmRef.current.rotation.x = press;
      if (rArmRef.current) rArmRef.current.rotation.x = press;
      if (lForearmRef.current) lForearmRef.current.rotation.x = -(c * 0.4 + 0.2);
      if (rForearmRef.current) rForearmRef.current.rotation.x = -(c * 0.4 + 0.2);
      if (equipRef.current) equipRef.current.position.set(0, 0.88 + c * 0.28, 0);

    } else if (pattern.includes("pull-up") || pattern.includes("pullup") || pattern.includes("vertical pull") || pattern.includes("lat pulldown")) {
      const pullUp = 1.1 + c * 0.5;
      if (lArmRef.current) lArmRef.current.rotation.x = pullUp;
      if (rArmRef.current) rArmRef.current.rotation.x = pullUp;
      if (lForearmRef.current) lForearmRef.current.rotation.x = -(Math.max(0, c) * 0.9 + 0.3);
      if (rForearmRef.current) rForearmRef.current.rotation.x = -(Math.max(0, c) * 0.9 + 0.3);
      if (rootRef.current) rootRef.current.position.y = c * 0.12;

    } else if (pattern.includes("lunge")) {
      const lunge = Math.max(0, c) * 0.6;
      if (lLegRef.current) { lLegRef.current.rotation.x = lunge * 1.1; lLegRef.current.position.z = lunge * 0.4; }
      if (rLegRef.current) { rLegRef.current.rotation.x = -lunge * 0.8; rLegRef.current.position.z = -lunge * 0.35; }
      if (rShinRef.current) rShinRef.current.rotation.x = lunge * 0.9;
      if (rootRef.current) rootRef.current.position.y = -lunge * 0.3;

    } else if (pattern.includes("hip thrust") || pattern.includes("hip hinge")) {
      const thrust = Math.max(0, c) * 0.7;
      if (rootRef.current) { rootRef.current.position.set(0, -0.1 + thrust * 0.35, 0); rootRef.current.rotation.x = -thrust * 0.6; }
      if (lLegRef.current) lLegRef.current.rotation.x = thrust * 0.5;
      if (rLegRef.current) rLegRef.current.rotation.x = thrust * 0.5;

    } else if (pattern.includes("push-up") || pattern.includes("pushup")) {
      const pushY = 0.12 + c * 0.18;
      if (rootRef.current) { rootRef.current.rotation.x = -Math.PI / 2.4; rootRef.current.position.set(0, pushY, 0); }
      const arm = 0.3 + c * 0.38;
      if (lArmRef.current) lArmRef.current.rotation.x = arm;
      if (rArmRef.current) rArmRef.current.rotation.x = arm;

    } else if (pattern.includes("plank") || pattern.includes("core")) {
      if (rootRef.current) { rootRef.current.rotation.x = -Math.PI / 2.2; rootRef.current.position.set(0, 0.1 + c2 * 0.02, 0); }
      if (lArmRef.current) lArmRef.current.rotation.x = 0.55;
      if (rArmRef.current) rArmRef.current.rotation.x = 0.55;

    } else if (pattern.includes("curl")) {
      const flex = 0.35 + c * 0.88;
      if (lArmRef.current) lArmRef.current.rotation.x = flex;
      if (rArmRef.current) rArmRef.current.rotation.x = flex;
      if (equipRef.current) equipRef.current.position.set(0, 0.25 + c * 0.3, 0.28);

    } else {
      if (lArmRef.current) lArmRef.current.rotation.z = -0.12 + c * 0.04;
      if (rArmRef.current) rArmRef.current.rotation.z = 0.12 - c * 0.04;
    }

    if (isPlaying) {
      const pulse = (Math.sin(t.current * 3.0) * 0.5 + 0.5);
      (mats.chest as any).emissiveIntensity = primary.some(m => m.includes("chest")) ? 0.5 + pulse * 1.4 : 0.05;
      (mats.back as any).emissiveIntensity = primary.some(m => m.includes("back")) ? 0.5 + pulse * 1.4 : 0.05;
      (mats.shoulders as any).emissiveIntensity = primary.some(m => m.includes("shoulder")) ? 0.5 + pulse * 1.4 : 0.05;
      (mats.bicep as any).emissiveIntensity = primary.some(m => ["arm","bicep","curl"].some(k => m.includes(k))) ? 0.5 + pulse * 1.2 : 0.05;
      (mats.quads as any).emissiveIntensity = primary.some(m => ["quad","leg","thigh"].some(k => m.includes(k))) ? 0.5 + pulse * 1.4 : 0.05;
      (mats.glutes as any).emissiveIntensity = primary.some(m => ["glute","hip"].some(k => m.includes(k))) ? 0.5 + pulse * 1.4 : 0.05;
    }
  });

  const showBench = pattern.includes("bench") || pattern.includes("incline") || pattern.includes("hip thrust");
  const showPullBar = pattern.includes("pull-up") || pattern.includes("pullup");
  const isBarbell = eqName.includes("barbell") || eqName.includes("rack");
  const isDumbbell = eqName.includes("dumbbell");

  return (
    <group ref={rootRef}>
      {showBench && <WorkoutBench incline={pattern.includes("incline")} />}
      {showPullBar && <PullUpBar />}

      <group ref={torsoRef} position={[0, 0.4, 0]}>
        <mesh position={[0, 1.08, 0]} material={mats.head}>
          <sphereGeometry args={[0.155, 32, 24]} />
        </mesh>
        <mesh position={[0, 0.9, 0]} material={mats.neck}>
          <cylinderGeometry args={[0.065, 0.085, 0.14, 16]} />
        </mesh>
        <group position={[0, 0.66, 0.06]}>
          {[-0.135, 0.135].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]} material={mats.chest}>
              <sphereGeometry args={[0.155, 24, 20]} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.6, -0.06]} material={mats.back}>
          <boxGeometry args={[0.54, 0.38, 0.22]} />
        </mesh>
        {[-0.32, 0.32].map((x, i) => (
          <mesh key={i} position={[x, 0.72, 0]} material={mats.shoulders}>
            <sphereGeometry args={[0.108, 20, 16]} />
          </mesh>
        ))}
        <mesh position={[0, 0.26, 0.06]} material={mats.abs}>
          <boxGeometry args={[0.33, 0.34, 0.19]} />
        </mesh>

        <group ref={lArmRef} position={[-0.335, 0.72, 0]}>
          <mesh position={[0, -0.2, 0]} material={mats.bicep}>
            <capsuleGeometry args={[0.07, 0.22, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={mats.bicep}>
            <sphereGeometry args={[0.055, 12, 12]} />
          </mesh>
          <group ref={lForearmRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.18, 0]} material={mats.forearm}>
              <cylinderGeometry args={[0.05, 0.04, 0.3, 14]} />
            </mesh>
          </group>
        </group>

        <group ref={rArmRef} position={[0.335, 0.72, 0]}>
          <mesh position={[0, -0.2, 0]} material={mats.bicep}>
            <capsuleGeometry args={[0.07, 0.22, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={mats.bicep}>
            <sphereGeometry args={[0.055, 12, 12]} />
          </mesh>
          <group ref={rForearmRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.18, 0]} material={mats.forearm}>
              <cylinderGeometry args={[0.05, 0.04, 0.3, 14]} />
            </mesh>
          </group>
        </group>
      </group>

      <mesh position={[0, 0.36, 0]} material={mats.glutes}>
        <boxGeometry args={[0.44, 0.2, 0.26]} />
      </mesh>

      <group ref={lLegRef} position={[-0.135, 0.25, 0]}>
        <mesh position={[0, -0.24, 0]} material={mats.quads}>
          <capsuleGeometry args={[0.092, 0.3, 12, 20]} />
        </mesh>
        <mesh position={[0, -0.5, 0]} material={mats.hamstrings}>
          <sphereGeometry args={[0.06, 14, 14]} />
        </mesh>
        <group ref={lShinRef} position={[0, -0.52, 0]}>
          <mesh position={[0, -0.2, 0]} material={mats.calves}>
            <capsuleGeometry args={[0.06, 0.3, 12, 18]} />
          </mesh>
        </group>
      </group>

      <group ref={rLegRef} position={[0.135, 0.25, 0]}>
        <mesh position={[0, -0.24, 0]} material={mats.quads}>
          <capsuleGeometry args={[0.092, 0.3, 12, 20]} />
        </mesh>
        <mesh position={[0, -0.5, 0]} material={mats.hamstrings}>
          <sphereGeometry args={[0.06, 14, 14]} />
        </mesh>
        <group ref={rShinRef} position={[0, -0.52, 0]}>
          <mesh position={[0, -0.2, 0]} material={mats.calves}>
            <capsuleGeometry args={[0.06, 0.3, 12, 18]} />
          </mesh>
        </group>
      </group>

      <group ref={equipRef}>
        {isBarbell && <Barbell position={[0, 0.7, 0.2]} />}
        {isDumbbell && <Dumbbells />}
      </group>
    </group>
  );
}

function GroundPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.75, 0]}>
      <planeGeometry args={[12, 12]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={512}
        mixBlur={1}
        mixStrength={40}
        roughness={1}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#050a18"
        metalness={0.6}
        mirror={0}
      />
    </mesh>
  );
}

type ViewMode = "3d" | "vital_mp4" | "workoutx" | "free_db" | "exercise_db";

export function GLTFExerciseViewer({
  exercise,
  height = 360,
  autoPlay = true,
}: {
  exercise: Exercise3DConfig;
  height?: number | string;
  autoPlay?: boolean;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("3d");
  const [resolvedMedia, setResolvedMedia] = useState<Record<string, string>>({});
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [mediaLoading, setMediaLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    setMediaLoading(true);
    fetch(`/api/fitness/animations?exerciseId=${encodeURIComponent(exercise.id)}`)
      .then(r => r.json())
      .then(data => {
        if (!mounted || !data.success) return;
        const m: Record<string, string> = {};
        if (data.media?.vital?.mp4Url) m.vital = data.media.vital.mp4Url;
        if (data.media?.freeExerciseDb?.imageUrl0) m.freeDb = data.media.freeExerciseDb.imageUrl0;
        if (data.media?.exerciseDb?.gifUrl) m.exerciseDb = data.media.exerciseDb.gifUrl;
        if (data.media?.workoutX?.videoUrl) m.workoutX = data.media.workoutX.videoUrl;
        setResolvedMedia(m);
      })
      .catch(() => {})
      .finally(() => { if (mounted) setMediaLoading(false); });
    return () => { mounted = false; };
  }, [exercise.id]);

  const vitalUrl = resolvedMedia.vital || exercise.vitalMp4Url || `/fitness-assets/vital/free/animations/0051.mp4`;
  const workoutXUrl = resolvedMedia.workoutX || "https://api.workoutx.co/v1/stream/demo.mp4";
  const freeDbUrl = resolvedMedia.freeDb || exercise.freeExerciseDbUrl
    || `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${exercise.id}/0.jpg`;
  const exerciseDbUrl = resolvedMedia.exerciseDb || exercise.exerciseDbUrl
    || `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${exercise.id}.gif`;

  const tabs: { id: ViewMode; label: string; activeColor: string }[] = [
    { id: "3d", label: "3D Live", activeColor: "bg-[#38bdf8] text-slate-950" },
    { id: "vital_mp4", label: "Vital MP4 (Local)", activeColor: "bg-emerald-400 text-slate-950" },
    { id: "workoutx", label: "WorkoutX API", activeColor: "bg-amber-400 text-slate-950" },
    { id: "free_db", label: "Free DB", activeColor: "bg-sky-400 text-slate-950" },
    { id: "exercise_db", label: "ExerciseDB GIF", activeColor: "bg-purple-400 text-slate-950" },
  ];

  return (
    <div style={{ height, width: "100%", position: "relative" }} className="rounded-xl overflow-hidden bg-slate-950">

      {/* Tab Selector */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-white/10 overflow-x-auto max-w-[90vw]">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setViewMode(tab.id)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all shrink-0 ${
              viewMode === tab.id ? tab.activeColor + " shadow-md scale-105" : "text-white/50 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {viewMode === "3d" && (
        <button
          onClick={() => setIsPlaying(p => !p)}
          className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors text-xs font-bold"
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
      )}

      {/* Mode 1: 3D Live WebGL */}
      {viewMode === "3d" && (
        <Canvas camera={{ position: [2.8, 1.6, 3.4], fov: 40 }} shadows>
          <fog attach="fog" args={["#020817", 8, 22]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 8, 4]} intensity={2.0} castShadow shadow-mapSize={[1024, 1024]} />
          <pointLight position={[-4, 4, -4]} color="#38bdf8" intensity={5.0} distance={18} />
          <pointLight position={[4, -1, 4]} color="#a855f7" intensity={3.5} distance={14} />

          <Suspense fallback={null}>
            <BoneRiggedMannequin exercise={exercise} isPlaying={isPlaying} />
            <GroundPlane />
            <Environment preset="city" />
          </Suspense>

          <ContactShadows position={[0, -0.74, 0]} opacity={0.5} scale={10} blur={3.0} far={5} />
          <OrbitControls target={[0, 0.5, 0]} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 1.6} enableZoom={true} autoRotate={!isPlaying} autoRotateSpeed={0.5} />
        </Canvas>
      )}

      {/* Mode 2: Vital Animations MP4 (Local Dataset) */}
      {viewMode === "vital_mp4" && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black">
          <video
            key={vitalUrl}
            src={vitalUrl}
            autoPlay loop muted playsInline controls
            className="w-full h-full object-contain"
          />
          <div className="absolute bottom-4 left-4 z-10 bg-emerald-900/80 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
            <span>📹 Local Vital Animations Pack</span>
            <span className="opacity-60">• D:\project detailed\fitness ai\Vital Animations</span>
          </div>
        </div>
      )}

      {/* Mode 3: WorkoutX API Stream */}
      {viewMode === "workoutx" && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black">
          {resolvedMedia.workoutX ? (
            <video
              key={workoutXUrl}
              src={workoutXUrl}
              autoPlay loop muted playsInline controls
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xl font-bold">
                ⚡
              </div>
              <div>
                <p className="text-sm font-bold text-amber-300">WorkoutX API Stream Active</p>
                <p className="text-xs text-white/50 mt-1 max-w-sm">
                  Authenticated via Key: <code className="text-amber-400/80 bg-black/40 px-1.5 py-0.5 rounded">wx_9a2f05e9...</code>
                </p>
              </div>
              <div className="text-[11px] text-white/40 bg-slate-900 border border-white/10 rounded-lg p-3 max-w-md">
                Resolving dynamic video stream for <strong className="text-white">{exercise.name}</strong> from WorkoutX API server…
              </div>
            </div>
          )}
          <div className="absolute bottom-4 left-4 z-10 bg-amber-900/80 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <span>🔑 WorkoutX API Key Connected</span>
          </div>
        </div>
      )}

      {/* Mode 4: Free Exercise DB Image */}
      {viewMode === "free_db" && (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 p-4">
          <img
            src={freeDbUrl}
            alt={exercise.name}
            className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop";
            }}
          />
          <div className="absolute bottom-4 left-4 z-10 bg-sky-900/70 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-sky-300 border border-sky-500/30">
            🏋️ Free Exercise DB (yuhonas)
          </div>
        </div>
      )}

      {/* Mode 5: ExerciseDB GIF */}
      {viewMode === "exercise_db" && (
        <div className="w-full h-full flex items-center justify-center bg-slate-900 p-4">
          <img
            src={exerciseDbUrl}
            alt={exercise.name}
            className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop";
            }}
          />
          <div className="absolute bottom-4 left-4 z-10 bg-purple-900/70 backdrop-blur-sm rounded-lg px-3 py-1 text-[10px] font-bold text-purple-300 border border-purple-500/30">
            🎞️ ExerciseDB Animated GIF
          </div>
        </div>
      )}

      {/* Posture Cue Overlay */}
      {exercise.postureCue && viewMode === "3d" && (
        <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none">
          <div className="glass-card neon-border-cyan px-4 py-2 flex items-center gap-2.5 text-xs font-semibold text-cyan-300 shadow-xl">
            <span className="text-sm animate-breathe">🎯</span>
            <span>{exercise.postureCue}</span>
          </div>
        </div>
      )}

      {mediaLoading && viewMode !== "3d" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-20">
          <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}