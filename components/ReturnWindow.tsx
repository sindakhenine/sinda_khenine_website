"use client";

import {useId, useState} from "react";
import type journal from "@/content/writing/journal.json";
import styles from "./ReturnWindow.module.css";

type Labels = typeof journal.en.demo;
const deadlines = [60, 30];

export function ReturnWindow({labels}: {labels: Labels}) {
  const [day, setDay] = useState(45);
  const control = useId();
  const result = day <= deadlines[1] ? 0 : day <= deadlines[0] ? 1 : 2;
  const reading = `${labels.day} ${day}`;

  return <div id="return-window" className={styles.demo}>
    <div className={styles.heading}>
      <label htmlFor={control}>{labels.label}</label>
      <span>{reading}</span>
    </div>
    <input id={control} type="range" min={0} max={75} value={day} aria-valuetext={reading}
      onChange={event => setDay(event.target.valueAsNumber)}/>
    <div className={styles.ticks} aria-hidden="true">
      {[0,15,30,45,60,75].map(tick => <span key={tick}>{tick}</span>)}
    </div>
    <dl>
      {deadlines.map((limit, index) => <div key={limit}>
        <dt>{index === 0 ? labels.old : labels.current} · {labels.limits[index]}</dt>
        <dd data-eligible={day <= limit}>{day <= limit ? labels.yes : labels.no}</dd>
      </div>)}
    </dl>
    <p role="status">{labels.results[result]}</p>
  </div>;
}
