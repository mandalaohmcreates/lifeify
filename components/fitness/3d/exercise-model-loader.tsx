"use client";

import React, { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

interface ExerciseModelLoaderProps {
  exerciseId: string;
  scale?: number;
  position?: [number, number, number];
  onLoaded?: (scene: THREE.Group) => void;
}

const HumanoidPlaceholder: React.FC<Omit<ExerciseModelLoaderProps, 'exerciseId' | 'onLoaded'>> = ({
  scale = 1,
  position = [0, 0, 0],
}) => {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.6, 16]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      <mesh position={[-0.4, 1.0, 0]} rotation={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#777777" />
      </mesh>
      <mesh position={[0.4, 1.0, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#777777" />
      </mesh>
      <mesh position={[-0.15, 0.35, 0]}>
        <cylinderGeometry args={[0.1, 0.08, 0.7, 16]} />
        <meshStandardMaterial color="#555555" />
      </mesh>
      <mesh position={[0.15, 0.35, 0]}>
        <cylinderGeometry args={[0.1, 0.08, 0.7, 16]} />
        <meshStandardMaterial color="#555555" />
      </mesh>
    </group>
  );
};

export const ExerciseModelLoader: React.FC<ExerciseModelLoaderProps> = ({
  exerciseId,
  scale = 1,
  position = [0, 0, 0],
  onLoaded,
}) => {
  const path = `/fitness-assets/models/${exerciseId}.glb`;
  const { scene } = useGLTF(path);

  useEffect(() => {
    if (scene && onLoaded) {
      onLoaded(scene as unknown as THREE.Group);
    }
  }, [scene, onLoaded]);

  return <primitive object={scene} scale={scale} position={position} />;
};

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const ExerciseModelLoaderWithSuspense: React.FC<ExerciseModelLoaderProps> = (props) => {
  return (
    <ErrorBoundary fallback={<HumanoidPlaceholder scale={props.scale} position={props.position} />}>
      <Suspense fallback={<HumanoidPlaceholder scale={props.scale} position={props.position} />}>
        <ExerciseModelLoader {...props} />
      </Suspense>
    </ErrorBoundary>
  );
};
