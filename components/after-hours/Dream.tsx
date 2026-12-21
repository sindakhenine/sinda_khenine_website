"use client";

import Image from "next/image";
import {useCallback, useRef, useState} from "react";
import {Link} from "@/i18n/navigation";
import {localizedPath, type Locale} from "@/i18n/routing";
import {dreamPath, type DreamCopy} from "@/content/site/after-hours";
import type {Session} from "@/lib/dream/player";
import {Stage, Wave} from "./Stage";
import "./dream.css";

const languages = [["en", "English"], ["de", "Deutsch"], ["fr", "Français"]] as const;

function Moon() {
  return <svg viewBox="0 0 42 42" width="38" height="38" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M25 4C14 9 10 29 32 32A16 16 0 1 1 25 4Z" strokeWidth="1.25"/>
    <path d="M29 5Q30 14 37 15Q30 16 29 25Q28 16 21 15Q28 14 29 5" fill="currentColor" stroke="none"/>
    <circle cx="36" cy="7" r="1" fill="currentColor" stroke="none"/>
    <ellipse cx="20" cy="23" rx="21" ry="5" transform="rotate(-32 20 23)" opacity=".72"/>
  </svg>;
}

function Portal() {
  return <div className="dream-portal" aria-hidden="true">
    <svg viewBox="-320 -320 640 640" fill="none" stroke="currentColor" className="dream-orbit">
      <defs>
        <path id="glint" d="M0 -13Q.8 -.8 10 0Q.8 .8 0 13Q-.8 .8 -10 0Q-.8 -.8 0 -13Z" stroke="none" fill="currentColor"/>
      </defs>
      <g strokeWidth=".55">
        <circle r="264" opacity=".39"/><circle r="271" opacity=".32" strokeDasharray="1 6"/>
        <ellipse rx="315" ry="183" transform="rotate(-34)" opacity=".32"/>
        <circle r="218" opacity=".25"/>
      </g>
      <g className="dream-orbiting">
        <use href="#glint" x="-216" y="-152"/><use href="#glint" x="170" y="202"/>
        <circle cx="-108" cy="241" r="3" fill="currentColor"/><circle cx="83" cy="-251" r="2" fill="currentColor"/>
        <circle cx="242" cy="-106" r="4"/><circle cx="-242" cy="106" r="3"/>
      </g>
    </svg>
    <Image className="dream-key-art" src="/media/after-hours/the-dream.webp" alt="" width={1920} height={1080} priority unoptimized/>
  </div>;
}

function PlayMark() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
    <path d="M4 3.2a1.2 1.2 0 0 1 1.8-1L17.1 9a1.2 1.2 0 0 1 0 2L5.8 17.8a1.2 1.2 0 0 1-1.8-1Z"/>
  </svg>;
}

export function Dream({copy, locale}: {copy: DreamCopy; locale: Locale}) {
  const [sound, setSound] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const previous = useRef<HTMLElement | null>(null);

  function enter(index: number, button: HTMLElement) {
    previous.current = button;
    // Unlock audio in the click itself, before the lazy import resolves on mobile.
    let context: AudioContext | undefined;
    if (sound && window.AudioContext) {
      try {
        context = new AudioContext();
        void context.resume().catch(() => {});
      } catch {
        // The player can start silently and the sound button will allow a retry.
      }
    }
    setSession({index, context});
  }

  const exit = useCallback((soundEnabled?: boolean) => {
    if (soundEnabled !== undefined) setSound(soundEnabled);
    setSession(null);
    requestAnimationFrame(() => previous.current?.focus({preventScroll: true}));
  }, []);

  return <div className="dream-room">
    <div className="dream-cover" hidden={!!session}>
      <div className="dream-mast">
        <Link className="dream-home" href="/" aria-label={copy.home}>
          <svg width="23" height="18" viewBox="0 0 23 18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M22 9H2m7-7L2 9l7 7"/></svg>
          <span>Sinda Khenine</span>
        </Link>
        <div className="dream-logo" lang="en"><Moon/>After Hours</div>
        <nav className="dream-lang" aria-label={copy.lang}>
          {languages.map(([id, name]) => <a href={localizedPath(dreamPath, id)} key={id} hrefLang={id} lang={id} aria-label={name} aria-current={id === locale ? "page" : undefined}>{id}</a>)}
        </nav>
      </div>
      <div className="dream-hero">
        <Portal/>
        <div className="dream-copy">
          <div className="dream-meta"><i/>{copy.art}<b/>{copy.duration}</div>
          <h1 lang="en">The <em>Dream</em></h1>
          <p>{copy.line}</p>
          <div className="dream-buttons">
            <button type="button" className="dream-enter" onClick={event => enter(0, event.currentTarget)}><PlayMark/>{copy.enter}</button>
            <button type="button" className="dream-audio" aria-pressed={sound} aria-label={sound ? copy.mute : copy.unmute} onClick={() => setSound(!sound)}>
              <Wave/>{sound ? copy.soundOn : copy.soundOff}
            </button>
          </div>
        </div>
      </div>
      <div className="dream-scenes">
        <div className="dream-caption">
          <h2>{copy.scenes}</h2><i/>
          <span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 16v-5a9 9 0 1 1 18 0v5"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg>{copy.headphones}</span>
        </div>
        <div className="dream-strip">
          {copy.names.map((name, i) => <button key={i} type="button" onClick={event => enter(i, event.currentTarget)} aria-label={copy.scene + " " + (i + 1) + ", " + name}>
            <span className="dream-still">
              <Image src={"/media/after-hours/act-" + (i + 1) + ".webp"} alt="" width={600} height={294} unoptimized/>
              <PlayMark/>
            </span>
            <span className="dream-scene-name"><b>0{i + 1}</b><span>{name}</span></span>
          </button>)}
        </div>
      </div>
    </div>
    {session && <Stage session={session} exit={exit} copy={copy}/>}
  </div>;
}
