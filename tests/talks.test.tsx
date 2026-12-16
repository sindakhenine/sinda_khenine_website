import React from "react";
import {cleanup, fireEvent, render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {readFileSync} from "node:fs";
import {ConferenceVideo} from "../components/ConferenceVideo";
import {ReturnWindow} from "../components/ReturnWindow";
import journal from "../content/writing/journal.json";
import film from "../content/speaking/film.json";
import {locales} from "../i18n/routing";

vi.mock("@/i18n/navigation", () => ({
  Link: ({children, ...props}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>
}));

afterEach(cleanup);

describe("Berlin talk and writing exercise", () => {
  it.each(locales)("provides the %s film, transcript and link to the exercise", locale => {
    const view = render(<ConferenceVideo locale={locale}/>);
    const video = view.container.querySelector("video")!;
    expect(video.controls && video.playsInline && video.muted).toBe(true);
    const media = "/media/sinda_conference_reel";
    const file = media + (locale === "en" ? "" : "-"+locale) + ".mp4";
    expect(video.querySelector("source")?.getAttribute("src")).toBe(file+"?v=2");
    expect(readFileSync("public"+file).toString("ascii",4,8)).toBe("ftyp");
    expect(video.getAttribute("poster")).toBe(media+"_poster.jpg?v=2");
    fireEvent.click(view.getByText(film[locale].read));
    expect(view.container.querySelector("details[open]")?.textContent).toContain(film[locale].limit);
    expect(view.getByRole("link").getAttribute("href")).toBe("/writing#return-window");
  });

  it.each(locales)("compares both inclusive deadlines in %s", locale => {
    const labels = journal[locale].demo;
    const view = render(<ReturnWindow labels={labels}/>);
    const slider = view.getByRole("slider", {name: labels.label}) as HTMLInputElement;
    expect(slider.value).toBe("45");
    for (const day of [0,30,31,45,60,61,75]) {
      fireEvent.change(slider,{target:{value:String(day)}});
      expect(slider.getAttribute("aria-valuetext")).toBe(labels.day+" "+day);
      expect(view.getAllByRole("definition").map(item => item.textContent))
        .toEqual([day<=60?labels.yes:labels.no, day<=30?labels.yes:labels.no]);
      expect(view.getByRole("status").textContent).toBe(labels.results[day<=30?0:day<=60?1:2]);
    }
  });
});
