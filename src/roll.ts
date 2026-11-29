export type DiceMode = "d20" | "d100";
export type Roll = {
  id: string;
  mode: DiceMode;
  value: number;
  seed: number;
  tens?: number;
  ones?: number;
  startedAt: number;
};

function randomUint() {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0];
}

export function makeRoll(mode: DiceMode): Roll {
  if (mode === "d100") {
    const tensSeed = randomUint();
    const onesSeed = randomUint();
    const tens = tensSeed % 10;
    const ones = (onesSeed % 10) + 1;
    return {
      id: crypto.randomUUID(), mode, seed: tensSeed ^ onesSeed, tens, ones,
      value: tens * 10 + ones, startedAt: Date.now()
    };
  }
  const seed = randomUint();
  return { id: crypto.randomUUID(), mode, value: (seed % 20) + 1, seed, startedAt: Date.now() };
}
