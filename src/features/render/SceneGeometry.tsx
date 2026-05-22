import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import type { GeometryKind } from '@/types';
import { defaultVertexShader, defaultFragmentShader } from '@/features/shaders/shaderService';

interface Props {
  geometry: GeometryKind;
  count: number;
}

function buildInstances(kind: GeometryKind, count: number): THREE.InstancedMesh | null {
  let geom: THREE.BufferGeometry;
  switch (kind) {
    case 'box':
      geom = new THREE.BoxGeometry(1, 1, 1);
      break;
    case 'sphere':
      geom = new THREE.SphereGeometry(0.6, 24, 16);
      break;
    case 'torusKnot':
      geom = new THREE.TorusKnotGeometry(0.55, 0.18, 128, 16);
      break;
    case 'particles':
      geom = new THREE.IcosahedronGeometry(0.4, 1);
      break;
    default:
      return null;
  }
  const mat = new THREE.ShaderMaterial({
    vertexShader: defaultVertexShader,
    fragmentShader: defaultFragmentShader,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#22D3EE') } },
  });
  const mesh = new THREE.InstancedMesh(geom, mat, Math.max(1, count));
  const dummy = new THREE.Object3D();
  const radius = Math.max(6, Math.sqrt(count) * 0.45);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * Math.cbrt(Math.random());
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    );
    const s = 0.4 + Math.random() * 1.2;
    dummy.scale.setScalar(s);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export default function SceneGeometry({ geometry, count }: Props) {
  const shaders = useSelector((s: RootState) => s.shaders);
  const activeProgram = shaders.programs.find((p) => p.id === shaders.activeId);
  const ref = useRef<THREE.InstancedMesh>(null);

  const mesh = useMemo(() => buildInstances(geometry, count), [geometry, count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.08;
    ref.current.rotation.x = Math.sin(t * 0.1) * 0.15;
    const m = ref.current.material as THREE.ShaderMaterial;
    if (m.uniforms?.uTime) m.uniforms.uTime.value = t;
  });

  if (!mesh) return null;

  const material: THREE.ShaderMaterial = mesh.material as THREE.ShaderMaterial;
  if (activeProgram && activeProgram.status === 'ok') {
    material.vertexShader = activeProgram.vertexSource;
    material.fragmentShader = activeProgram.fragmentSource;
    material.needsUpdate = true;
  }

  return <primitive object={mesh} ref={ref} />;
}
