import {useEffect, useRef, useState} from "react";
import type {DreamCopy} from "@/content/site/after-hours";
import type {Session} from "@/lib/dream/player";
import "./stage.css";

export function Wave() {
  return <svg aria-hidden="true" viewBox="0 0 28 24" className="wave">
    <path d="M2 10v4"/><path d="M6 6v12"/><path d="M10 3v18"/><path d="M14 8v8"/><path d="M18 5v14"/><path d="M22 7v10"/><path d="M26 10v4"/>
  </svg>;
}

function Back() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg>;
}

type Props = {session: Session; exit: (soundEnabled?: boolean) => void; copy: DreamCopy};

export function Stage({session, exit, copy}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    let dispose: (() => void) | undefined;
    const stage = root.current;
    let active = true;
    const frame = requestAnimationFrame(async () => {
      try {
        const {mountDream} = await import("@/lib/dream/player");
        if (active && stage) {
          dispose = mountDream(stage, {...session, exit, copy, onError: setProblem});
        }
      } catch {
        if (active) setProblem(copy.problem);
      }
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      if (dispose) dispose();
      // Strict Mode can replay effects while the same stage is still mounted.
      else if (!stage?.isConnected && session.context?.state !== "closed") void session.context?.close();
    };
  }, [session, exit, copy]);

  return <div ref={root} className="dream-stage" role="region" aria-label="The Dream" tabIndex={-1}>
    <canvas id="world" aria-label={copy.canvas}/>
    <div id="loading" role="status" hidden={!!problem}><i/>{copy.loading}</div>
    <div id="hud" hidden>
      <div className="top">
        <button id="exit" className="wordmark" aria-label={copy.exit} title={copy.exit + " (Esc)"}><Back/><span lang="en">The Dream</span></button>
        <div className="utilities">
          <button id="audio" aria-label={copy.unmute} aria-pressed="false" title="M"><Wave/><span>{copy.soundOff}</span></button>
          <span className="divider"/>
          <button id="screen" aria-label={copy.full} title={copy.full + " (F)"}>
            <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
              <path className="open" d="M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6"/>
              <path className="close" d="M3 9h6V3M21 9h-6V3M9 21v-6H3M15 21v-6h6"/>
            </svg>
          </button>
        </div>
      </div>
      <div id="actions">
        <button id="back" title={copy.back} hidden><Back/><span>{copy.back}</span></button>
        <button id="shift" title={copy.shift}>
          <span className="beacon">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="M20 0L40 20 20 40 0 20Z" fill="none" stroke="currentColor" strokeWidth=".8"/>
              <path d="M20 5C21.5 16 24 18.5 35 20 24 21.5 21.5 24 20 35 18.5 24 16 21.5 5 20 16 18.5 18.5 16 20 5Z" fill="currentColor"/>
            </svg>
          </span>
          <span className="shift-label">{copy.shift}</span>
        </button>
      </div>
      <div className="bottom">
        <div className="act">
          <div className="act-index"><span id="act-number"/><i/><span className="total">05</span></div>
          <h2 id="act-name"/>
        </div>
        <div className="transport">
          <button id="play" aria-label={copy.pause}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path className="playing" d="M6 4h3.5v16H6zM14.5 4H18v16h-3.5z"/><path className="paused" d="M6 3.5 21 12 6 20.5Z"/></svg>
          </button>
          <span id="time">00:00</span>
          <div className="track">
            <div className="rail"/>
            <input type="range" min="0" max="3599" step="1" defaultValue="0" aria-label={copy.position} id="scrub"/>
          </div>
          <span className="length">01:00</span>
        </div>
        <div className="modes" role="group" aria-label={copy.mode}>
          <button id="auto" aria-pressed="true">{copy.guided}</button>
          <button id="free" aria-pressed="false" title={copy.drag}>{copy.free}</button>
        </div>
        <small>Sinda Khenine <span>|</span> After Hours</small>
      </div>
      <div role="status" id="hint"/>
    </div>
    {problem && <div id="problem" role="alert">{problem}<button onClick={() => exit()}><Back/>{copy.retry}</button></div>}
  </div>;
}
