import * as THREE from "three";

export function getLifeifyMaterial(type: "primary" | "secondary" | "neutral") {
  if (type === "primary") {
    return new THREE.MeshStandardMaterial({
      color: 0xff4d6d,
      emissive: 0xff1e56,
      emissiveIntensity: 0.8,
      roughness: 0.25,
      metalness: 0.2,
    });
  }
  if (type === "secondary") {
    return new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.15,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: 0x222a38,
    emissive: 0x0d131d,
    emissiveIntensity: 0.1,
    roughness: 0.6,
    metalness: 0.3,
  });
}
