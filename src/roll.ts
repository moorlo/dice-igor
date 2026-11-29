export type Roll = { id: string; value: number; seed: number; startedAt: number };

export function makeRoll(): Roll {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return { id: crypto.randomUUID(), value: (bytes[0] % 20) + 1, seed: bytes[0], startedAt: Date.now() };
}
