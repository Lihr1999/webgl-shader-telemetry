import * as THREE from 'three';

export interface CompileResult {
  ok: boolean;
  log: string;
  durationMs: number;
  program: WebGLProgram | null;
}

const cachedMaterials = new Map<string, THREE.ShaderMaterial>();

function materialKey(vertex: string, fragment: string): string {
  let h = 2166136261;
  const s = vertex + '\0' + fragment;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h.toString(16);
}

export function compileShaderMaterial(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): CompileResult {
  const start = performance.now();

  const vs = gl.createShader(gl.VERTEX_SHADER)!;
  gl.shaderSource(vs, vertexSource);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(vs) || 'Unknown vertex compile error';
    gl.deleteShader(vs);
    return { ok: false, log: `Vertex error: ${log}`, durationMs: performance.now() - start, program: null };
  }

  const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
  gl.shaderSource(fs, fragmentSource);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(fs) || 'Unknown fragment compile error';
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return { ok: false, log: `Fragment error: ${log}`, durationMs: performance.now() - start, program: null };
  }

  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'Unknown link error';
    gl.deleteProgram(prog);
    return { ok: false, log: `Link error: ${log}`, durationMs: performance.now() - start, program: null };
  }

  const durationMs = performance.now() - start;

  const mat = new THREE.ShaderMaterial({
    vertexShader: vertexSource,
    fragmentShader: fragmentSource,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#22D3EE') },
    },
  });
  mat.needsUpdate = true;

  const key = materialKey(vertexSource, fragmentSource);
  cachedMaterials.set(key, mat);

  return { ok: true, log: 'Compiled successfully', durationMs, program: prog };
}

export function getCachedMaterial(vertex: string, fragment: string): THREE.ShaderMaterial | undefined {
  return cachedMaterials.get(materialKey(vertex, fragment));
}

export function clearShaderCache(): void {
  cachedMaterials.forEach((m) => m.dispose());
  cachedMaterials.clear();
}

export const defaultVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const defaultFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;
  uniform vec3 uColor;
  void main() {
    float fres = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    float wave = sin(vPosition.y * 4.0 + uTime * 2.0) * 0.5 + 0.5;
    vec3 col = mix(uColor, vec3(0.1, 0.2, 0.6), wave);
    col += fres * vec3(0.4, 0.9, 1.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;
