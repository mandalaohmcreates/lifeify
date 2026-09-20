import * as THREE from 'three';

const vertexShader = `
uniform float uTime;
uniform float uPulseIntensity;

varying vec3 vNormal;
varying vec2 vUv;

void main() {
    vNormal = normal;
    vUv = uv;
    
    // Calculate a small displacement based on normal and sine wave
    float displacement = sin(uTime * 2.0) * 0.02 * uPulseIntensity;
    vec3 newPosition = position + normal * displacement;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
`;

const fragmentShader = `
uniform float uTime;
uniform vec3 uColor;
uniform float uPulseIntensity;

varying vec3 vNormal;
varying vec2 vUv;

void main() {
    // Base color could just be the uColor
    vec3 baseColor = uColor * 0.5;
    vec3 glowColor = uColor;
    
    // Mix based on sine wave
    float mixFactor = sin(uTime * 3.0) * 0.5 + 0.5;
    vec3 finalColor = mix(baseColor, glowColor, mixFactor);
    
    // Apply intensity
    finalColor = finalColor * uPulseIntensity;
    
    gl_FragColor = vec4(finalColor, 1.0);
}
`;

export function createMusclePulseShader(color: THREE.Color, intensity: number): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: color },
            uPulseIntensity: { value: intensity }
        },
        transparent: true
    });
}

export function updateMusclePulseShader(mat: THREE.ShaderMaterial, time: number): void {
    if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = time;
    }
}
