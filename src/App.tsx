import { useEffect, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { DiceScene } from "./DiceScene";
import { makeRoll, Roll, DiceMode } from "./roll";

const METADATA_KEY = "com.roll20.dice/last-roll";

export function App() {
  const [mode, setMode] = useState<DiceMode>("d20");
  const [result, setResult] = useState(20);
  const [rolling, setRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<Roll | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.onReady(() => {
      unsubscribe = OBR.room.onMetadataChange((metadata) => {
        const roll = metadata[METADATA_KEY] as Roll | undefined;
        if (!roll?.id || seen.current.has(roll.id)) return;
        seen.current.add(roll.id);
        play(roll);
      });
    });
    return () => unsubscribe?.();
  }, []);

  function play(roll: Roll) {
        setLastRoll(roll); setMode(roll.mode ?? "d20"); setResult(roll.value); setRolling(true);
    window.setTimeout(() => setRolling(false), 2200);
  }

  async function roll() {
    if (rolling) return;
    const next = makeRoll(mode);
    seen.current.add(next.id);
    play(next);
    try { await OBR.room.setMetadata({ [METADATA_KEY]: next }); } catch { /* standalone preview */ }
  }

  const critical = !rolling && mode === "d20" && result === 20 ? "NATURAL 20!" : !rolling && result === 1 ? "NATURAL 1" : null;
  const title = mode === "d20" ? "D20" : "D100 + D10";
  const percentileBreakdown = lastRoll && lastRoll.mode === "d100" ? `${lastRoll.tens === 0 ? "00" : lastRoll.tens! * 10} + ${lastRoll.ones}` : undefined;
  return <main className={result === 20 && mode === "d20" && !rolling ? "critical success" : result === 1 && !rolling ? "critical failure" : ""}>
    <header><div><span className="eyebrow">ARCANE DICE ENGINE</span><h1>ROLL<span>20</span></h1></div><span className="d20-mark">{mode === "d20" ? "D20" : "D100"}</span></header>
    <nav className="mode-switch" aria-label="Dice type"><button className={mode === "d20" ? "selected" : ""} onClick={() => setMode("d20")} disabled={rolling}>D20</button><button className={mode === "d100" ? "selected" : ""} onClick={() => setMode("d100")} disabled={rolling}>D100 + D10</button></nav>
    <section className="stage"><DiceScene rolling={rolling} mode={mode} result={result} seed={lastRoll?.seed ?? result} /><div className="result" aria-live="polite">{rolling ? <span className="rolling-label">ROLLING…</span> : critical ? <><strong>{result}</strong><em>{critical}</em></> : <><strong>{result}</strong><em>{percentileBreakdown ? `${percentileBreakdown} = ${result}` : title}</em></>}</div></section>
    <button className="roll-button" onClick={roll} disabled={rolling}><span>{rolling ? "CASTING" : mode === "d20" ? "ROLL D20" : "ROLL D100"}</span><small>{rolling ? "The die is in motion" : mode === "d20" ? "Roll one twenty-sided die" : "Roll percentile dice"}</small></button>
    <footer><span>{lastRoll ? "SYNCHRONIZED WITH THE ROOM" : "READY TO ROLL"}</span><span>{mode === "d20" ? "1 × D20" : "D100 + D10"}</span></footer>
  </main>;
}
