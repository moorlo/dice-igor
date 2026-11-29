import { useEffect, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { DiceScene } from "./DiceScene";
import { makeRoll, Roll } from "./roll";

const CHANNEL = "com.roll20.d20/roll";

export function App() {
  const [result, setResult] = useState(20);
  const [rolling, setRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<Roll | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.initialize().then(() => {
      unsubscribe = OBR.broadcast.onMessage(CHANNEL, (event) => {
        const roll = event.data as Roll;
        if (!roll?.id || seen.current.has(roll.id)) return;
        seen.current.add(roll.id);
        play(roll);
      });
    }).catch(() => undefined);
    return () => unsubscribe?.();
  }, []);

  function play(roll: Roll) {
    setLastRoll(roll); setResult(roll.value); setRolling(true);
    window.setTimeout(() => setRolling(false), 2200);
  }

  async function roll() {
    if (rolling) return;
    const next = makeRoll();
    seen.current.add(next.id);
    play(next);
    try { await OBR.broadcast.sendMessage(CHANNEL, next); } catch { /* standalone preview */ }
  }

  const critical = !rolling && result === 20 ? "NATURAL 20!" : !rolling && result === 1 ? "NATURAL 1" : null;
  return <main className={result === 20 && !rolling ? "critical success" : result === 1 && !rolling ? "critical failure" : ""}>
    <header><div><span className="eyebrow">ARCANE DICE ENGINE</span><h1>ROLL<span>20</span></h1></div><span className="d20-mark">D20</span></header>
    <section className="stage"><DiceScene rolling={rolling} result={result} /><div className="result" aria-live="polite">{rolling ? <span className="rolling-label">ROLLING…</span> : critical ? <><strong>{result}</strong><em>{critical}</em></> : <><strong>{result}</strong><em>LAST RESULT</em></>}</div></section>
    <button className="roll-button" onClick={roll} disabled={rolling}><span>{rolling ? "CASTING" : "ROLL20"}</span><small>{rolling ? "The die is in motion" : "Roll the die"}</small></button>
    <footer><span>{lastRoll ? "SYNCHRONIZED WITH THE ROOM" : "READY TO ROLL"}</span><span>1 × D20</span></footer>
  </main>;
}
