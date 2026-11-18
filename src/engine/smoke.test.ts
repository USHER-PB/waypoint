import { describe, expect, it } from 'vitest';

// Toolchain smoke test: proves TypeScript + Vitest run end to end.
// Replaced by the real red-flag tests in the next part.
describe('toolchain', () => {
  it('runs a typed test', () => {
    const add = (a: number, b: number): number => a + b;
    expect(add(2, 3)).toBe(5);
  });
});
