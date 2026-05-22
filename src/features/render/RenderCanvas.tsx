import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { useTelemetry } from '@/features/telemetry/useTelemetry';
import SceneGeometry from './SceneGeometry';
import SceneLighting from './SceneLighting';

function WebGLCapture() {
  const { gl } = useThree();
  const register = useTelemetry();
  useEffect(() => {
    register(gl);
  }, [gl, register]);
  return null;
}

function SceneContent() {
  const scene = useSelector((s: RootState) => s.scene);
  const settings = useSelector((s: RootState) => s.settings);
  return (
    <>
      <PerspectiveCamera makeDefault position={[6, 4, 6]} fov={55} />
      <OrbitControls enableDamping dampingFactor={0.08} makeDefault />
      <color attach="background" args={[0.043, 0.063, 0.125]} />
      <fog attach="fog" args={['#0B1020', 10, 40]} />
      <Stars radius={60} depth={40} count={1500} factor={3} fade speed={0.4} />
      <SceneLighting />
      <SceneGeometry geometry={scene.geometry} count={scene.count} />
      <EffectComposer multisampling={0}>
        {scene.bloom && <Bloom intensity={0.6} luminanceThreshold={0.2} luminanceSmoothing={0.9} mipmapBlur />}
        <Vignette eskil={false} offset={0.25} darkness={0.6} />
      </EffectComposer>
    </>
  );
}

export default function RenderCanvas() {
  const settings = useSelector((s: RootState) => s.settings);
  const [glError, setGlError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div ref={ref} className="relative w-full h-full rounded-lg overflow-hidden" style={{ background: '#05070f' }}>
      {glError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6">
          <div className="text-lg font-semibold" style={{ color: 'var(--danger)' }}>
            WebGL 2.0 不可用
          </div>
          <div className="text-xs max-w-md" style={{ color: 'var(--text-secondary)' }}>
            {glError}
          </div>
          <div className="text-[11px] mono" style={{ color: 'var(--text-muted)' }}>
            请使用最新版本的 Chrome / Firefox / Safari，并确保硬件加速已启用。
          </div>
        </div>
      ) : (
        <Canvas
          dpr={settings.degradeResolution}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            failIfMajorPerformanceCaveat: false,
          }}
          onCreated={({ gl }) => {
            const ctx = gl.getContext();
            if (!ctx) {
              setGlError('未能获取 WebGL 渲染上下文。');
            } else if (!(ctx instanceof WebGL2RenderingContext)) {
              setGlError('当前浏览器或设备不支持 WebGL 2.0，已降级到 WebGL 1.0，部分功能可能不可用。');
            }
          }}
        >
          <SceneContent />
          <WebGLCapture />
        </Canvas>
      )}
    </div>
  );
}
