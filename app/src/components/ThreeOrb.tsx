import React, { useRef } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { shaderMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

// === PEARL MERCURY SWIRL SHADER ===
// This shader implements the 'Swirl' upgrade:
// 1. Vortex-like texture using atan(z,x)
// 2. Pearl/Paste gradient mixing
// 3. Fresnel edge glow without mirror reflections

const PearlSwirlMaterial = shaderMaterial(
    {
        uTime: 0,
    },
    // VERTEX SHADER
    `
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vPos;

    void main() {
      vNormal = normal;
      vPos = position;

      // Organic Wave Distortion
      // sin waves on multiple axes for "breathing" liquid effect
      // Organic Blob Shape (High Amplitude, Low Frequency)
      // Makes the sphere look like a floating liquid drop/amoeba
      float wave =
        sin(position.y * 1.0 + uTime * 0.8) +
        sin(position.x * 0.8 + uTime * 0.6) +
        sin(position.z * 1.1 + uTime * 0.7);

      // Floating Abstract Liquid Effect
      // Subtle breathing (0.1) instead of heavy blob distortion to prevent glitchy intersection
      vec3 displaced = position + normal * wave * 0.1;

      gl_Position = projectionMatrix *
                    modelViewMatrix *
                    vec4(displaced, 1.0);
    }
  `,
    // FRAGMENT SHADER
    `
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vPos;

    void main() {
      vec3 viewDir = normalize(cameraPosition - vPos);

      // 1. Fresnel Edge (Softer Metallic Glow)
      float fresnel = pow(1.0 - dot(viewDir, normalize(vNormal)), 3.0);

      // 2. Swirl Calculation (Multi-axis flow to prevent "white side" issue)
      // Instead of simple atan(), we combine sine waves on X, Y, Z for uniform coverage
      float flow = sin(vPos.x * 3.0 + uTime) * sin(vPos.y * 3.0 + uTime * 0.5) + sin(vPos.z * 3.0 + vPos.y * 2.0);

      // 3. Base Pearl Colors (DEEP CONTRAST)
      // Base A is now much darker (Mauve/Taupe) to ensure the "backside" has color
      vec3 baseA = vec3(0.65, 0.60, 0.68); // Deep Muted Mauve (Shadow)
      vec3 baseB = vec3(0.98, 0.95, 0.90); // Bright Champagne (Highlight)

      // Mix based on flow pattern
      vec3 color = mix(baseA, baseB, flow * 0.5 + 0.5);

      // 4. Subtle Warm/Iridescent Tint
      // Adds a golden sheen to the shiny parts, and a reddish tint to shadows
      color += fresnel * vec3(0.15, 0.12, 0.05); // Gold Rim
      
      // Inject slight chromatic variance in shadows to kill "plain" look
      color.r += (1.0 - flow) * 0.05; 
      color.b += (1.0 - flow) * 0.02;

      gl_FragColor = vec4(color, 1.0);
    }
  `
);

extend({ PearlSwirlMaterial });

declare global {
    namespace JSX {
        interface IntrinsicElements {
            pearlSwirlMaterial: any;
        }
    }
}

interface ThreeOrbProps {
    state: 'idle' | 'listening' | 'processing';
}

const Orb: React.FC<ThreeOrbProps> = ({ state }) => {
    const materialRef = useRef<any>(null);
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((_, delta) => {
        if (materialRef.current) {
            // Speed controls
            // Idle: 0.5 (Slow swirl)
            // Listening: 1.2 (Active)
            // Processing: 2.0 (Fast thinking)
            const speed = state === 'listening' ? 1.2 : state === 'processing' ? 2.0 : 0.5;
            materialRef.current.uTime += delta * speed;
        }

        if (meshRef.current) {
            // Very slow rotation to show off the swirl texture (0.0007 as per ref)
            meshRef.current.rotation.y += 0.0007;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
            {/* Switched to TorusKnot for that "Infinity/Complex" AI look */}
            <mesh ref={meshRef} scale={1.2}>
                <torusKnotGeometry args={[0.65, 0.2, 200, 64]} />
                {/* @ts-ignore */}
                <pearlSwirlMaterial ref={materialRef} />
            </mesh>
        </Float>
    );
};

export const ThreeOrb: React.FC<ThreeOrbProps> = ({ state }) => {
    return (
        <div className="w-full h-full">
            <Canvas
                camera={{ position: [0, 0, 8], fov: 45 }}
                gl={{
                    toneMapping: THREE.ACESFilmicToneMapping,
                    outputColorSpace: THREE.SRGBColorSpace,
                    antialias: true
                }}
            >
                {/* No external lighting or env maps needed - Shader handles everything */}
                <Orb state={state} />
            </Canvas>
        </div>
    );
};

export default ThreeOrb;
