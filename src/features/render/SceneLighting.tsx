import { useMemo } from 'react';

export default function SceneLighting() {
  const key = useMemo(() => Math.random(), []);
  return (
    <group key={key}>
      <ambientLight intensity={0.35} color="#9bb8ff" />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.4}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 2, -4]} intensity={0.8} color="#22D3EE" />
      <pointLight position={[4, -2, 4]} intensity={0.6} color="#8b5cf6" />
    </group>
  );
}
