import React from "react";
import {cleanup, fireEvent, render, waitFor} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {Dream} from "@/components/after-hours/Dream";
import {dreamCopy, dreamPath} from "@/content/site/after-hours";
import {siteConfig} from "@/content/site/config";
import {locales} from "@/i18n/routing";
import {mountDream} from "@/lib/dream/player";

vi.mock("@/i18n/navigation", () => ({Link: "a"}));
vi.mock("@/lib/dream/player", () => ({mountDream: vi.fn()}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("After Hours", () => {
  it("opens The Dream directly from the personal site", () => {
    expect(siteConfig.navigation).toContainEqual(["After Hours", dreamPath]);
    expect(dreamPath).toBe("/after-hours/the-dream");
  });

  it.each(locales)("starts only the chosen scene and releases it on return in %s", async locale => {
    const copy = dreamCopy[locale];
    const dispose = vi.fn();
    vi.mocked(mountDream).mockImplementation((root, {exit}) => {
      root.querySelector<HTMLButtonElement>("#exit")!.onclick = () => exit(false);
      return dispose;
    });
    const view = render(<Dream locale={locale} copy={copy}/>);
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(view.getByRole("heading", {name: "The Dream"})).toBeTruthy();
    expect(view.getByRole("link", {name: copy.home})).toBeTruthy();
    expect(view.container.querySelectorAll(".dream-strip button")).toHaveLength(5);
    fireEvent.click(view.getByRole("button", {name: copy.mute}));
    fireEvent.click(view.getByRole("button", {name: new RegExp(copy.names[2])}));
    await waitFor(() => expect(mountDream).toHaveBeenCalledOnce());
    expect(vi.mocked(mountDream).mock.calls[0][1]).toMatchObject({index: 2, context: undefined});
    fireEvent.click(view.container.querySelector("#exit")!);
    expect(dispose).toHaveBeenCalledOnce();
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(view.getByRole("button", {name: copy.unmute}).getAttribute("aria-pressed")).toBe("false");
  });
});
