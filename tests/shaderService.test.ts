import { describe, it, expect, beforeEach } from 'vitest';
import { defaultVertexShader, defaultFragmentShader, clearShaderCache } from '@/features/shaders/shaderService';

beforeEach(() => {
  clearShaderCache();
});

describe('shader defaults', () => {
  it('has vertex and fragment shaders', () => {
    expect(defaultVertexShader).toContain('gl_Position');
    expect(defaultFragmentShader).toContain('gl_FragColor');
  });
});
